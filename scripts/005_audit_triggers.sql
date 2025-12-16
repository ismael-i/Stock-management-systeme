-- =============================================
-- AUDIT LOG TRIGGERS
-- =============================================

-- Function to log changes to products
CREATE OR REPLACE FUNCTION public.audit_product_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, new_values)
    VALUES (auth.uid(), 'create', 'product', NEW.id, to_jsonb(NEW));
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
    VALUES (auth.uid(), 'update', 'product', NEW.id, to_jsonb(OLD), to_jsonb(NEW));
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values)
    VALUES (auth.uid(), 'delete', 'product', OLD.id, to_jsonb(OLD));
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trigger_audit_products
  AFTER INSERT OR UPDATE OR DELETE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_product_changes();

-- Function to log changes to stock_requests
CREATE OR REPLACE FUNCTION public.audit_request_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, new_values)
    VALUES (auth.uid(), 'create', 'stock_request', NEW.id, to_jsonb(NEW));
  ELSIF TG_OP = 'UPDATE' THEN
    -- Log specific status changes
    IF OLD.status != NEW.status THEN
      IF NEW.status = 'approved' THEN
        INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
        VALUES (auth.uid(), 'approve', 'stock_request', NEW.id, to_jsonb(OLD), to_jsonb(NEW));
      ELSIF NEW.status = 'rejected' THEN
        INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
        VALUES (auth.uid(), 'reject', 'stock_request', NEW.id, to_jsonb(OLD), to_jsonb(NEW));
      ELSE
        INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
        VALUES (auth.uid(), 'update', 'stock_request', NEW.id, to_jsonb(OLD), to_jsonb(NEW));
      END IF;
    ELSE
      INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
      VALUES (auth.uid(), 'update', 'stock_request', NEW.id, to_jsonb(OLD), to_jsonb(NEW));
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values)
    VALUES (auth.uid(), 'delete', 'stock_request', OLD.id, to_jsonb(OLD));
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trigger_audit_requests
  AFTER INSERT OR UPDATE OR DELETE ON public.stock_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_request_changes();

-- Function to log stock entries
CREATE OR REPLACE FUNCTION public.audit_stock_entry()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (auth.uid(), 'create', 'stock_entry', NEW.id, to_jsonb(NEW));
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_audit_stock_entries
  AFTER INSERT ON public.stock_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_stock_entry();

-- Function to log stock exits
CREATE OR REPLACE FUNCTION public.audit_stock_exit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (auth.uid(), 'create', 'stock_exit', NEW.id, to_jsonb(NEW));
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_audit_stock_exits
  AFTER INSERT ON public.stock_exits
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_stock_exit();
