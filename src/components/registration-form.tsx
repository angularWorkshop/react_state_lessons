import { useState, type FormEvent, type ReactElement } from 'react';

import { calculateTotal, parseAttendees, type TicketType } from '../pricing';
import { CouponField } from './coupon-field';
import { PriceSummary } from './price-summary';

const EMAIL = /^\S+@\S+\.\S+$/;

export function RegistrationForm(): ReactElement {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ticket, setTicket] = useState<TicketType>('standard');
  const [attendeesInput, setAttendeesInput] = useState('1');
  // Lifted here: PriceSummary needs it, CouponField only reports it.
  const [coupon, setCoupon] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const attendees = parseAttendees(attendeesInput);
  const nameError = name.trim() === '' ? 'Enter your name' : null;
  const emailError = EMAIL.test(email.trim()) ? null : 'Enter a valid email';

  function register(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || emailError || attendees === null) {
      setResult(null);
      return;
    }
    const total = calculateTotal(ticket, attendees, coupon);
    setResult(`Registered ${name.trim()} (${email.trim()}): ${attendees} × ${ticket}, $${total}`);
  }

  return (
    <form aria-label="Registration" onSubmit={register} noValidate>
      <div className="row">
        <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
        <input aria-label="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
      </div>
      {submitted && nameError && <p className="error">{nameError}</p>}
      {submitted && emailError && <p className="error">{emailError}</p>}

      <div className="row">
        <select
          aria-label="Ticket type"
          value={ticket}
          onChange={(event) => setTicket(event.target.value as TicketType)}
        >
          <option value="standard">Standard</option>
          <option value="student">Student</option>
          <option value="vip">VIP</option>
        </select>
        <input
          aria-label="Attendees"
          type="number"
          value={attendeesInput}
          onChange={(event) => setAttendeesInput(event.target.value)}
        />
      </div>
      {attendees === null && <p className="error">Choose 1 to 10 attendees</p>}

      <CouponField onApply={setCoupon} />
      <PriceSummary ticket={ticket} attendees={attendees} coupon={coupon} onRemoveCoupon={() => setCoupon(null)} />

      <button type="submit" disabled={attendees === null}>
        Register
      </button>
      {result && <p role="status">{result}</p>}
    </form>
  );
}
