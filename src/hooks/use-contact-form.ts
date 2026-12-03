"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { sendContact, type ContactFields } from '@/lib/contact';

const emptyFields: ContactFields = { name: '', email: '', company: '', message: '' };

export function useContactForm() {
  const [formData, setFormData] = useState<ContactFields>(emptyFields);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const pending = useRef(false);

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setFormData(previous => ({ ...previous, [name]: value }));
    setResult(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const botcheck = new FormData(event.currentTarget).get('botcheck');
    if (botcheck) return;

    pending.current = true;
    setIsSubmitting(true);
    setResult(null);
    try {
      await sendContact(formData);
      setFormData(emptyFields);
      setResult({ type: 'success', message: 'Your message has been submitted. Thanks for getting in touch!' });
    } catch (error) {
      setResult({ type: 'error', message: error instanceof Error ? error.message : 'Unable to send your message. Please try again.' });
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  return { formData, isSubmitting, result, handleSubmit, handleInputChange };
}
