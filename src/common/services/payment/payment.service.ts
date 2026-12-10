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
