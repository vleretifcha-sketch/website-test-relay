import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {PhoneWithCountryField, nationalAffiche} from './PhoneWithCountryField';

afterEach(() => cleanup());

// D1061Y — avant : « 600000001 » collé (Mon profil) ; après : « 6 00 00 00 01 », comme les autres numéros de l’application.
it('affiche un numéro français par paires et n’émet que des chiffres', () => {
  const onChange = vi.fn();
  render(<PhoneWithCountryField id="tel" value="+33600000001" onChange={onChange}/>);
  const input = screen.getByRole('textbox') as HTMLInputElement;
  expect(input.value).toBe('6 00 00 00 01');
  fireEvent.change(input, {target: {value: '6 00 00 00 02'}});
  expect(onChange).toHaveBeenLastCalledWith('+33600000002');
  expect(input.value).toBe('6 00 00 00 02');
});

it('laisse les autres pays tels que saisis', () => {
  expect(nationalAffiche('BE', '470123456')).toBe('470123456');
  expect(nationalAffiche('FR', '61')).toBe('6 1');
});
