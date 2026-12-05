import { useState } from "react";
import Button from "./ui/Button.jsx";
import { ArrowRight, WhatsApp } from "./ui/Icons.jsx";

const paymentMethods = [
  {
    value: "Cash on Delivery",
    description: "Pay in cash when your order is delivered.",
  },
  {
    value: "JazzCash",
    description:
      "Manual wallet payment. Verified details are shared on WhatsApp after order confirmation.",
  },
  {
    value: "Easypaisa",
    description:
      "Manual wallet payment. Verified details are shared on WhatsApp after order confirmation.",
  },
];

const initialValues = {
  fullName: "",
  whatsapp: "",
  city: "",
  address: "",
  paymentMethod: "Cash on Delivery",
  instructions: "",
};

export default function CheckoutForm({ onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    const digits = values.whatsapp.replace(/\D/g, "");

    if (!values.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!values.whatsapp.trim()) {
      nextErrors.whatsapp = "Please enter your WhatsApp number.";
    } else if (digits.length < 10 || digits.length > 15) {
      nextErrors.whatsapp = "Enter a valid WhatsApp number with country code.";
    }
    if (!values.city.trim()) {
      nextErrors.city = "Please enter your city.";
    }
    if (!values.address.trim()) {
      nextErrors.address = "Please enter your complete delivery address.";
    }
    if (!values.paymentMethod) {
      nextErrors.paymentMethod = "Please choose a payment method.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      fullName: values.fullName.trim(),
      whatsapp: values.whatsapp.trim(),
      city: values.city.trim(),
      address: values.address.trim(),
      paymentMethod: values.paymentMethod,
      instructions: values.instructions.trim(),
    });
  };

  const isManualPayment =
    values.paymentMethod === "JazzCash" ||
    values.paymentMethod === "Easypaisa";

  return (
    <form className="checkout-form" onSubmit={handleSubmit} noValidate>
      <div className="checkout-form__section">
        <div className="checkout-form__section-head">
          <span className="checkout-form__step">01</span>
          <div>
            <h2>Customer information</h2>
            <p>We use these details only to confirm and deliver your order.</p>
          </div>
        </div>

        <div className="checkout-form__fields">
          <label className="checkout-field">
            <span>
              Full Name <em>*</em>
            </span>
            <input
              type="text"
              name="fullName"
              value={values.fullName}
              onChange={handleChange}
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "fullName-error" : undefined}
            />
            {errors.fullName && (
              <small className="checkout-field__error" id="fullName-error">
                {errors.fullName}
              </small>
            )}
          </label>

          <label className="checkout-field">
            <span>
              WhatsApp Number <em>*</em>
            </span>
            <input
              type="tel"
              name="whatsapp"
              value={values.whatsapp}
              onChange={handleChange}
              placeholder="+92 3XX XXXXXXX"
              autoComplete="tel"
              aria-invalid={Boolean(errors.whatsapp)}
              aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
            />
            {errors.whatsapp && (
              <small className="checkout-field__error" id="whatsapp-error">
                {errors.whatsapp}
              </small>
            )}
          </label>

          <label className="checkout-field">
            <span>
              City <em>*</em>
            </span>
            <input
              type="text"
              name="city"
              value={values.city}
              onChange={handleChange}
              autoComplete="address-level2"
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? "city-error" : undefined}
            />
            {errors.city && (
              <small className="checkout-field__error" id="city-error">
                {errors.city}
              </small>
            )}
          </label>

          <label className="checkout-field checkout-field--full">
            <span>
              Complete Delivery Address <em>*</em>
            </span>
            <textarea
              name="address"
              rows={4}
              value={values.address}
              onChange={handleChange}
              autoComplete="street-address"
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? "address-error" : undefined}
            />
            {errors.address && (
              <small className="checkout-field__error" id="address-error">
                {errors.address}
              </small>
            )}
          </label>
        </div>
      </div>

      <fieldset className="checkout-form__section checkout-payment">
        <legend className="checkout-form__section-head">
          <span className="checkout-form__step">02</span>
          <span>
            <span className="checkout-payment__title">Payment method</span>
            <span className="checkout-payment__subtitle">
              Choose how you would like to pay.
            </span>
          </span>
        </legend>

        <div className="checkout-payment__options">
          {paymentMethods.map((method) => (
            <label
              key={method.value}
              className={`checkout-payment__option ${
                values.paymentMethod === method.value ? "is-selected" : ""
              }`.trim()}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.value}
                checked={values.paymentMethod === method.value}
                onChange={handleChange}
              />
              <span className="checkout-payment__copy">
                <strong>{method.value}</strong>
                <span>{method.description}</span>
              </span>
            </label>
          ))}
        </div>

        {errors.paymentMethod && (
          <small className="checkout-field__error">
            {errors.paymentMethod}
          </small>
        )}

        {isManualPayment && (
          <div className="checkout-payment__notice">
            <strong>Manual payment confirmation</strong>
            <p>
              We do not process JazzCash or Easypaisa payments on this website.
              After you place your order, we will confirm availability and share
              verified payment details on WhatsApp. Your order is confirmed only
              once payment is received and acknowledged.
            </p>
          </div>
        )}
      </fieldset>

      <div className="checkout-form__section">
        <div className="checkout-form__section-head">
          <span className="checkout-form__step">03</span>
          <div>
            <h2>Anything else?</h2>
            <p>Optional notes for your order or delivery.</p>
          </div>
        </div>

        <label className="checkout-field checkout-field--full">
          <span>Additional Instructions (optional)</span>
          <textarea
            name="instructions"
            rows={3}
            value={values.instructions}
            onChange={handleChange}
            placeholder="Gift note, delivery preference, landmark..."
          />
        </label>
      </div>

      <div className="checkout-form__submit">
        <Button type="submit" variant="primary" size="lg" full>
          <WhatsApp size={18} />
          Place Order
        </Button>
        <p>
          This opens WhatsApp with your order summary. No payment is processed
          on this website.
        </p>
      </div>
    </form>
  );
}
