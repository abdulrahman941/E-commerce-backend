
import { Injectable } from '@nestjs/common';
import stripe, { Stripe } from "stripe"
@Injectable()
export class PaymentService {
private stripe:stripe 
constructor(){
    this.stripe=new Stripe(process.env.STRIPE_SECRET_KEY as string)
}
//create session checkout
async checkoutSession({success_url=process.env.SUCCESS_URL as string,
    cancel_url=process.env.CANCEL_URL as string,
     discounts=[],
     metadata={},
     line_items,
    customer_email,
    mode="payment"
}:stripe.Checkout.SessionCreateParams){
const session = await this.stripe.checkout.sessions.create({
  customer_email,
  success_url,
  line_items,
  mode,
  cancel_url,
  discounts,
  metadata,
});
return session
}
}
















// import { Injectable } from '@nestjs/common';
// import Stripe from 'stripe';

// @Injectable()
// export class PaymentService {
//   private readonly stripe: Stripe;

//   constructor() {
//     const secretKey = process.env.STRIPE_SECRET_KEY;

//     if (!secretKey) {
//       throw new Error('STRIPE_SECRET_KEY is not defined in environment variables');
//     }

//     this.stripe = new Stripe(secretKey);
//   }

//   // create session checkout
//   async checkoutSession(params: {
//     line_items: Stripe.Checkout.SessionCreateParams.LineItem[];
//     customer_email?: string;
//     success_url?: string;
//     cancel_url?: string;
//     mode?: Stripe.Checkout.SessionCreateParams.Mode;
//     discounts?: Stripe.Checkout.SessionCreateParams.Discount[];
//     metadata?: Stripe.MetadataParam;
//   }) {
//     const successUrl = params.success_url ?? process.env.SUCCESS_URL;
//     const cancelUrl = params.cancel_url ?? process.env.CANCEL_URL;

//     if (!successUrl || !cancelUrl) {
//       throw new Error('SUCCESS_URL and CANCEL_URL must be defined');
//     }

//     const session = await this.stripe.checkout.sessions.create({
//       customer_email: params.customer_email,
//       success_url: successUrl,
//       cancel_url: cancelUrl,
//       line_items: params.line_items,
//       mode: params.mode ?? 'payment',
//       discounts: params.discounts ?? [],
//       metadata: params.metadata ?? {},
//     });

//     return session;
//   }
// }












