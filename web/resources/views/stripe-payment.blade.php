<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Add Credit Card</title>
    <script src="https://js.stripe.com/v3/"></script>
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <style>
        .StripeElement {
            box-sizing: border-box;
            height: 40px;
            padding: 10px 12px;
            border: 1px solid #ccc;
            border-radius: 4px;
            background-color: white;
            box-shadow: 0 1px 3px 0 #e6ebf1;
            -webkit-transition: box-shadow 150ms ease;
            transition: box-shadow 150ms ease;
        }
        .StripeElement--focus {
            box-shadow: 0 1px 3px 0 #cfd7df;
        }
        .StripeElement--invalid {
            border-color: #fa755a;
        }
        .StripeElement--webkit-autofill {
            background-color: #fefde5 !important;
        }
        .error {
            color: red;
            margin-top: 10px;
        }
    </style>
</head>
<body>
<h2>Add Credit Card to Shopify Account</h2>
<form id="payment-form" action="{{ route('payment.store') }}" method="POST">
    @csrf
    <input type="hidden" name="shop" value="{{ isset($shop)?$shop:null }}">
    <input type="hidden" name="customer_id" value="{{ $customerId }}">
    <div id="card-element">
        <!-- Stripe Elements will inject the card input here -->
    </div>
    <div id="card-errors" role="alert" class="error"></div>
    <button type="submit">Add Card</button>
</form>

<script>
  const stripe = Stripe('{{ config('services.stripe.api_keys.publishable_key') }}');
  const elements = stripe.elements();
  const card = elements.create('card', {
    style: {
      base: {
        fontSize: '16px',
        color: '#32325d',
      },
    },
  });
  card.mount('#card-element');

  const form = document.getElementById('payment-form');
  const errorElement = document.getElementById('card-errors');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const { token, error } = await stripe.createToken(card)
    if (error) {
      errorElement.textContent = error.message;
    } else {
      const hiddenInput = document.createElement('input');
      hiddenInput.type = 'hidden';
      hiddenInput.name = 'stripeToken';
      hiddenInput.value = token.id;
      form.appendChild(hiddenInput);
      form.submit();
    }
  });
</script>
</body>
</html>