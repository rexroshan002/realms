import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SPONSOR_UPI_CONFIG,
  buildUpiPaymentUri,
  formatUpiId,
  sanitizeSponsorAmount,
} from './upiSponsor';

test('UPI sponsor configuration targets exact mobile number 7676644158', () => {
  assert.equal(SPONSOR_UPI_CONFIG.mobileNumber, '7676644158');
  assert.equal(formatUpiId(), '7676644158@upi');
  assert.equal(formatUpiId('@ybl'), '7676644158@ybl');
  assert.equal(formatUpiId('okaxis'), '7676644158@okaxis');
});

test('buildUpiPaymentUri generates valid NPCI upi://pay links with and without fixed amount', () => {
  const openAmountUri = buildUpiPaymentUri({ amountInr: null });
  assert.ok(openAmountUri.startsWith('upi://pay?'));
  assert.ok(openAmountUri.includes('pa=7676644158%40upi'));
  assert.ok(openAmountUri.includes('cu=INR'));
  assert.equal(openAmountUri.includes('am='), false);

  const fixedAmountUri = buildUpiPaymentUri({
    handle: 'ybl',
    amountInr: 249,
    note: 'Coffee for REALMS',
  });
  assert.ok(fixedAmountUri.includes('pa=7676644158%40ybl'));
  assert.ok(fixedAmountUri.includes('am=249'));
  assert.ok(fixedAmountUri.includes('tn=Coffee+for+REALMS'));
});

test('sanitizeSponsorAmount bounds invalid, negative, and excessive amounts cleanly', () => {
  assert.equal(sanitizeSponsorAmount(null), null);
  assert.equal(sanitizeSponsorAmount(0), null);
  assert.equal(sanitizeSponsorAmount(-50), null);
  assert.equal(sanitizeSponsorAmount(Number.NaN), null);
  assert.equal(sanitizeSponsorAmount(99.4), 99);
  assert.equal(sanitizeSponsorAmount(500000), 100000);
});
