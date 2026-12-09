// The four boxes of the checkout form: Contact, Shipping address, Delivery and Payment.
// `form` = { values, errors, change, blur } comes from Checkout.jsx.
import { money } from '../../utils/format'

const COUNTRIES = ['United States', 'United Kingdom', 'United Arab Emirates', 'Egypt', 'Saudi Arabia', 'Canada', 'France', 'Germany']
const DELIVERY = [
  { value: 'standard', title: 'Standard', time: '3–5 business days' },
  { value: 'express', title: 'Express', time: '1–2 business days' },
]

// One labelled input with its error message. `as="select"` turns it into a dropdown.
function Field({ form, name, label, optional, wide, message = 'Required.', as: Tag = 'input', children, ...inputProps }) {
  const className = `field${wide ? ' md:col-span-2' : ''}${form.errors[name] ? ' err' : ''}`
  return (
    <div className={className}>
      <label htmlFor={`f-${name}`}>{label} {optional && <span className="font-normal text-muted">(optional)</span>}</label>
      <Tag id={`f-${name}`} name={name} value={form.values[name]} onChange={form.change} onBlur={form.blur} {...inputProps}>
        {children}
      </Tag>
      {message && <span className="msg">{message}</span>}
    </div>
  )
}

const Box = ({ children }) => <section className="panel p-5 md:p-7">{children}</section>
const BoxTitle = ({ children }) => <h2 className="mb-4 font-display text-[22px] font-medium md:text-2xl">{children}</h2>

export default function CheckoutForm({ form, method, onMethod, getTotals }) {
  return (
    <>
      {/* Checkout-Contact */}
      <Box>
        <BoxTitle>Contact</BoxTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Field form={form} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" message="Enter a valid email address." />
          <Field form={form} name="phone" label="Phone" optional type="tel" placeholder="+1 555 000 0000" autoComplete="tel" message="Enter a valid phone number." />
        </div>
      </Box>

      {/* Checkout-Shipping */}
      <Box>
        <BoxTitle>Shipping address</BoxTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Field form={form} name="first" label="First name" autoComplete="given-name" />
          <Field form={form} name="last" label="Last name" autoComplete="family-name" />
          <Field form={form} name="addr" label="Address" wide autoComplete="address-line1" />
          <Field form={form} name="apt" label="Apartment, suite" optional wide message={null} autoComplete="address-line2" />
          <Field form={form} name="city" label="City" autoComplete="address-level2" />
          <Field form={form} name="zip" label="Postal code" autoComplete="postal-code" />
          <Field form={form} name="country" label="Country" wide as="select" autoComplete="country-name">
            {COUNTRIES.map((country) => <option key={country}>{country}</option>)}
          </Field>
        </div>
      </Box>

      {/* Checkout-Delivery: standard or express */}
      <Box>
        <BoxTitle>Delivery</BoxTitle>
        <div className="grid gap-3">
          {DELIVERY.map((option) => {
            const { shipping } = getTotals(option.value) // the shipping price of this option
            return (
              <label className="opt" key={option.value}>
                <input type="radio" name="ship" checked={method === option.value} onChange={() => onMethod(option.value)} />
                <div className="flex-1"><strong>{option.title}</strong><small>{option.time}</small></div>
                <b>{shipping ? money(shipping) : 'Free'}</b>
              </label>
            )
          })}
        </div>
      </Box>

      {/* Checkout-Payment (demo only: nothing is sent anywhere) */}
      <Box>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-[22px] font-medium md:text-2xl">Payment</h2>
          <span className="flex items-center gap-1.5 text-[13px] text-muted"><i className="fa-solid fa-lock" /> Encrypted</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field form={form} name="card" label="Card number" wide inputMode="numeric" placeholder="1234 5678 9012 3456" autoComplete="cc-number" maxLength={23} message="Enter a valid card number." />
          <Field form={form} name="cname" label="Name on card" wide autoComplete="cc-name" />
          <Field form={form} name="exp" label="Expiry" inputMode="numeric" placeholder="MM / YY" autoComplete="cc-exp" maxLength={7} message="Enter a valid future date." />
          <Field form={form} name="cvc" label="CVC" inputMode="numeric" placeholder="123" autoComplete="cc-csc" maxLength={4} message="3 or 4 digits." />
        </div>
        <p className="mt-4 text-[13px] text-muted">This is a front-end prototype — card details are validated in your browser and never sent anywhere.</p>
      </Box>
    </>
  )
}
