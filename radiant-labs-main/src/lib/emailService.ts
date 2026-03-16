import emailjs from '@emailjs/browser';
import { CartItem } from '@/contexts/CartContext';

interface EnquiryFormData {
  name: string;
  email: string;
  company: string;
  phone: string;
  message: string;
}

const formatProductList = (items: CartItem[]): string => {
  return items
    .map(
      (item) =>
        `• ${item.product.name} (CAS: ${item.product.cas}) - Qty: ${item.quantity}`
    )
    .join('\n');
};

const formatProductListHtml = (items: CartItem[]): string => {
  return items
    .map(
      (item) =>
        `<tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.product.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; font-family: monospace;">${item.product.cas}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        </tr>`
    )
    .join('');
};

export const sendEnquiryEmails = async (
  formData: EnquiryFormData,
  items: CartItem[]
): Promise<{ success: boolean; error?: string }> => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;

  if (!serviceId || !templateId || !publicKey) {
    console.error('EmailJS configuration missing');
    // Fallback: use mailto as backup
    const subject = encodeURIComponent(`Product Enquiry from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\nCompany: ${formData.company}\nPhone: ${formData.phone}\n\nProducts:\n${formatProductList(items)}\n\nMessage:\n${formData.message}`
    );
    window.open(`mailto:${adminEmail || 'info@ncrl.com'}?subject=${subject}&body=${body}`);
    return { success: true };
  }

  try {
    // Send to admin
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: adminEmail || 'info@ncrl.com',
        from_name: formData.name,
        from_email: formData.email,
        company: formData.company,
        phone: formData.phone || 'Not provided',
        message: formData.message || 'No additional message',
        product_list: formatProductList(items),
        product_list_html: formatProductListHtml(items),
        subject: `New Product Enquiry from ${formData.company}`,
        is_admin: true,
      },
      publicKey
    );

    // Send confirmation to customer
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: formData.email,
        from_name: 'NCRL Team',
        from_email: adminEmail || 'info@ncrl.com',
        company: formData.company,
        phone: formData.phone || 'Not provided',
        message: `Thank you for your enquiry! We have received your request for the following products and will get back to you within 24-48 hours.`,
        product_list: formatProductList(items),
        product_list_html: formatProductListHtml(items),
        subject: `Enquiry Confirmation - NCRL`,
        is_admin: false,
        customer_name: formData.name,
      },
      publicKey
    );

    return { success: true };
  } catch (error) {
    console.error('Email send failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send email',
    };
  }
};
