-- =============================================
-- TRIGGERS AND FUNCTIONS
-- =============================================

-- Function to generate request number
CREATE OR REPLACE FUNCTION public.generate_request_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  year_prefix TEXT;
  seq_number INTEGER;
BEGIN
  year_prefix := TO_CHAR(NOW(), 'YYYY');
  SELECT COALESCE(MAX(CAST(SUBSTRING(request_number FROM 8) AS INTEGER)), 0) + 1
  INTO seq_number
  FROM public.stock_requests
  WHERE request_number LIKE 'BS-' || year_prefix || '-%';
  
  NEW.request_number := 'BS-' || year_prefix || '-' || LPAD(seq_number::TEXT, 5, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_generate_request_number
  BEFORE INSERT ON public.stock_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_request_number();

-- Function to update product stock on entry
CREATE OR REPLACE FUNCTION public.update_stock_on_entry()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.products
  SET current_stock = current_stock + NEW.quantity,
      updated_at = NOW()
  WHERE id = NEW.product_id;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_stock_on_entry
  AFTER INSERT ON public.stock_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_stock_on_entry();

-- Function to update product stock on exit
CREATE OR REPLACE FUNCTION public.update_stock_on_exit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.products
  SET current_stock = current_stock - NEW.quantity,
      updated_at = NOW()
  WHERE id = NEW.product_id;
  
  -- Check for low stock alert
  PERFORM public.check_stock_alert(NEW.product_id);
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_stock_on_exit
  AFTER INSERT ON public.stock_exits
  FOR EACH ROW
  EXECUTE FUNCTION public.update_stock_on_exit();

-- Function to check and create stock alerts
CREATE OR REPLACE FUNCTION public.check_stock_alert(p_product_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current_stock INTEGER;
  v_min_stock INTEGER;
  v_product_name TEXT;
BEGIN
  SELECT current_stock, min_stock_level, name
  INTO v_current_stock, v_min_stock, v_product_name
  FROM public.products
  WHERE id = p_product_id;
  
  IF v_current_stock <= 0 THEN
    INSERT INTO public.stock_alerts (product_id, alert_type, message)
    VALUES (p_product_id, 'out_of_stock', 'Produit "' || v_product_name || '" est en rupture de stock!')
    ON CONFLICT DO NOTHING;
  ELSIF v_current_stock <= v_min_stock THEN
    INSERT INTO public.stock_alerts (product_id, alert_type, message)
    VALUES (p_product_id, 'low_stock', 'Stock faible pour "' || v_product_name || '": ' || v_current_stock || ' unités restantes')
    ON CONFLICT DO NOTHING;
  END IF;
END;
$$;

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trigger_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trigger_suppliers_updated_at
  BEFORE UPDATE ON public.suppliers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trigger_stock_requests_updated_at
  BEFORE UPDATE ON public.stock_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Function to update request item delivered quantity
CREATE OR REPLACE FUNCTION public.update_delivered_quantity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.stock_request_items
  SET delivered_quantity = delivered_quantity + NEW.quantity
  WHERE id = NEW.request_item_id;
  
  -- Check if all items are delivered to mark request as completed
  PERFORM public.check_request_completion(NEW.request_id);
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_delivered_quantity
  AFTER INSERT ON public.stock_exits
  FOR EACH ROW
  WHEN (NEW.request_item_id IS NOT NULL)
  EXECUTE FUNCTION public.update_delivered_quantity();

-- Function to check if request is completed
CREATE OR REPLACE FUNCTION public.check_request_completion(p_request_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_pending_items INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO v_pending_items
  FROM public.stock_request_items
  WHERE request_id = p_request_id
  AND delivered_quantity < COALESCE(approved_quantity, requested_quantity);
  
  IF v_pending_items = 0 THEN
    UPDATE public.stock_requests
    SET status = 'completed'
    WHERE id = p_request_id AND status = 'processing';
  END IF;
END;
$$;
