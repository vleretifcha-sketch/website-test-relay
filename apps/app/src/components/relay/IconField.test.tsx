import {cleanup,render,screen} from '@testing-library/react';
import {afterEach,expect,it} from 'vitest';
import {IconField} from './IconField';

afterEach(cleanup);
// D864Y : « Icône devant, sans libellé » — fichier commun à D862Y et D864Y ; ces tests figent le contrat d’IconField.

it('D864Y keeps the hidden label as the accessible name and the icon, its tooltip and the star decorative',()=>{
  render(<IconField icon={<svg data-testid="icon"/>} label="Téléphone du patient" required><label><span className="sr-only">Téléphone du patient</span><input aria-required="true" placeholder="Téléphone"/></label></IconField>);
  const input=screen.getByRole('textbox',{name:'Téléphone du patient'});
  expect(input).toHaveAttribute('aria-required','true');
  const icon=screen.getByTitle('Téléphone du patient');
  expect(icon).toHaveAttribute('aria-hidden','true');expect(icon).toContainElement(screen.getByTestId('icon'));
  expect(icon).toHaveTextContent('*');expect(input).toHaveAccessibleName('Téléphone du patient');
});

it('D864Y shows no star on an optional field and keeps the control in the field column',()=>{
  render(<IconField icon={<svg/>} label="Note"><textarea aria-label="Note"/></IconField>);
  expect(screen.getByTitle('Note')).toHaveTextContent('');
  expect(screen.getByRole('textbox',{name:'Note'}).parentElement).toHaveClass('min-w-0','flex-1');
});

it('D864Y lets the icon follow the red of an invalid control and hides a menu’s own label',()=>{
  const {container}=render(<IconField icon={<svg/>} label="Acte" required className="mt-2"><button type="button" data-invalid="true">Choisir un acte</button></IconField>);
  const root=container.firstElementChild!;
  expect(root).toHaveClass('mt-2','[&:has([aria-invalid=true])>[data-field-icon]]:text-destructive','[&:has([data-invalid=true])>[data-field-icon]]:text-destructive','[&_.relay-menu-select>p]:sr-only');
  // Le sélecteur `:has` n’est évalué que par le navigateur (captures) : ici, l’icône visée est bien l’enfant direct marqué.
  const icon=screen.getByTitle('Acte');expect(icon).toHaveAttribute('data-field-icon');expect(icon.parentElement).toBe(root);
});
