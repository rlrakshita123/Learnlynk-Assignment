For adding an application fee using Stripe Checkout, I would start by creating a Checkout Session on the backend with the required amount and metadata that includes the application ID.  
Before redirecting the user, I would save a `payment_request` entry in Supabase so I can track the payment attempt.  
Once Stripe handles the user’s payment, it will notify my server through a webhook.  
Inside the webhook listener, I would validate the event using Stripe’s signature and then check for the `checkout.session.completed` event.  
When the payment succeeds, I would update the stored payment record to “paid” and also update the related application's stage (for example, marking it as “fee_paid”).  
If the payment fails or is abandoned, I would update the status accordingly so the application stays consistent with Stripe's state.

