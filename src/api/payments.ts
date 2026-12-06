export type CardForm = {
  number: string;
  holder: string;
};

export type ChargeResult = {
  receiptId: string;
};

export type ChargeFn = (form: CardForm, signal: AbortSignal) => Promise<ChargeResult>;

let receiptCounter = 0;

// Fake payment gateway: 1.2 s delay, cards ending with 0000 are declined.
export const chargeCard: ChargeFn = (form, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (form.number.endsWith('0000')) {
        reject(new Error('Card declined'));
      } else {
        receiptCounter += 1;
        resolve({ receiptId: `R-${receiptCounter}` });
      }
    }, 1200);

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Payment aborted', 'AbortError'));
    });
  });
