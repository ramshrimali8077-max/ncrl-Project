
CREATE POLICY "Admins can delete contact enquiries"
  ON public.contact_enquiries
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
