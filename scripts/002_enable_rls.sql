-- =============================================
-- ROW LEVEL SECURITY POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_request_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_exits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_alerts ENABLE ROW LEVEL SECURITY;

-- =============================================
-- HELPER FUNCTION: Get current user role
-- =============================================
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- =============================================
-- PROFILES POLICIES
-- =============================================
CREATE POLICY "profiles_select_all" ON public.profiles
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.get_user_role() = 'admin');

CREATE POLICY "profiles_delete_admin" ON public.profiles
  FOR DELETE USING (public.get_user_role() = 'admin' AND auth.uid() != id);

-- =============================================
-- SUPPLIERS POLICIES
-- =============================================
CREATE POLICY "suppliers_select_all" ON public.suppliers
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "suppliers_insert_admin" ON public.suppliers
  FOR INSERT WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "suppliers_update_admin" ON public.suppliers
  FOR UPDATE USING (public.get_user_role() = 'admin');

CREATE POLICY "suppliers_delete_admin" ON public.suppliers
  FOR DELETE USING (public.get_user_role() = 'admin');

-- =============================================
-- CATEGORIES POLICIES
-- =============================================
CREATE POLICY "categories_select_all" ON public.categories
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "categories_insert_admin" ON public.categories
  FOR INSERT WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "categories_update_admin" ON public.categories
  FOR UPDATE USING (public.get_user_role() = 'admin');

CREATE POLICY "categories_delete_admin" ON public.categories
  FOR DELETE USING (public.get_user_role() = 'admin');

-- =============================================
-- PRODUCTS POLICIES
-- =============================================
CREATE POLICY "products_select_all" ON public.products
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "products_insert_admin" ON public.products
  FOR INSERT WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "products_update_admin_gestionnaire" ON public.products
  FOR UPDATE USING (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "products_delete_admin" ON public.products
  FOR DELETE USING (public.get_user_role() = 'admin');

-- =============================================
-- STOCK ENTRIES POLICIES
-- =============================================
CREATE POLICY "stock_entries_select_all" ON public.stock_entries
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "stock_entries_insert_admin_gestionnaire" ON public.stock_entries
  FOR INSERT WITH CHECK (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "stock_entries_update_admin_gestionnaire" ON public.stock_entries
  FOR UPDATE USING (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "stock_entries_delete_admin" ON public.stock_entries
  FOR DELETE USING (public.get_user_role() = 'admin');

-- =============================================
-- STOCK REQUESTS POLICIES
-- =============================================
CREATE POLICY "stock_requests_select_own_or_admin_gestionnaire" ON public.stock_requests
  FOR SELECT USING (
    requested_by = auth.uid() 
    OR public.get_user_role() IN ('admin', 'gestionnaire')
  );

CREATE POLICY "stock_requests_insert_all" ON public.stock_requests
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND requested_by = auth.uid());

CREATE POLICY "stock_requests_update_own_or_admin_gestionnaire" ON public.stock_requests
  FOR UPDATE USING (
    (requested_by = auth.uid() AND status = 'pending')
    OR public.get_user_role() IN ('admin', 'gestionnaire')
  );

CREATE POLICY "stock_requests_delete_own_pending" ON public.stock_requests
  FOR DELETE USING (
    requested_by = auth.uid() AND status = 'pending'
  );

-- =============================================
-- STOCK REQUEST ITEMS POLICIES
-- =============================================
CREATE POLICY "stock_request_items_select" ON public.stock_request_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.stock_requests sr 
      WHERE sr.id = request_id 
      AND (sr.requested_by = auth.uid() OR public.get_user_role() IN ('admin', 'gestionnaire'))
    )
  );

CREATE POLICY "stock_request_items_insert" ON public.stock_request_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.stock_requests sr 
      WHERE sr.id = request_id 
      AND sr.requested_by = auth.uid()
    )
  );

CREATE POLICY "stock_request_items_update" ON public.stock_request_items
  FOR UPDATE USING (
    public.get_user_role() IN ('admin', 'gestionnaire')
  );

CREATE POLICY "stock_request_items_delete" ON public.stock_request_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.stock_requests sr 
      WHERE sr.id = request_id 
      AND sr.requested_by = auth.uid() 
      AND sr.status = 'pending'
    )
  );

-- =============================================
-- STOCK EXITS POLICIES
-- =============================================
CREATE POLICY "stock_exits_select_all" ON public.stock_exits
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "stock_exits_insert_gestionnaire_admin" ON public.stock_exits
  FOR INSERT WITH CHECK (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "stock_exits_update_gestionnaire_admin" ON public.stock_exits
  FOR UPDATE USING (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "stock_exits_delete_admin" ON public.stock_exits
  FOR DELETE USING (public.get_user_role() = 'admin');

-- =============================================
-- AUDIT LOGS POLICIES
-- =============================================
CREATE POLICY "audit_logs_select_admin" ON public.audit_logs
  FOR SELECT USING (public.get_user_role() = 'admin');

CREATE POLICY "audit_logs_insert_all" ON public.audit_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- =============================================
-- STOCK ALERTS POLICIES
-- =============================================
CREATE POLICY "stock_alerts_select_admin_gestionnaire" ON public.stock_alerts
  FOR SELECT USING (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "stock_alerts_insert_admin_gestionnaire" ON public.stock_alerts
  FOR INSERT WITH CHECK (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "stock_alerts_update_admin_gestionnaire" ON public.stock_alerts
  FOR UPDATE USING (public.get_user_role() IN ('admin', 'gestionnaire'));

CREATE POLICY "stock_alerts_delete_admin" ON public.stock_alerts
  FOR DELETE USING (public.get_user_role() = 'admin');
