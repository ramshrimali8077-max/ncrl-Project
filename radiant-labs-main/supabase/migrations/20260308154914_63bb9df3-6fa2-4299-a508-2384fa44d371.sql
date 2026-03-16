
CREATE TABLE public.admin_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read own chat messages"
  ON public.admin_chat_messages FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert own chat messages"
  ON public.admin_chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete own chat messages"
  ON public.admin_chat_messages FOR DELETE
  TO authenticated
  USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_admin_chat_messages_user ON public.admin_chat_messages(user_id, created_at);
