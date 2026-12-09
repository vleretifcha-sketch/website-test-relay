import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {BirthDateInput} from './BirthDateInput';
import {CivilDatePicker} from './CivilDatePicker';
import {focusFirstInvalid} from './focusFirstInvalid';
import {MenuSelect} from './MenuSelect';
import {FieldError,invalidControlClass,requiredLabelClass,RequiredLegend,ValidationSummary} from './requiredFields';

afterEach(()=>{cleanup();vi.restoreAllMocks();});
// D862Y : convention commune des champs obligatoires — étoile hors du nom accessible, rouge porté par aria-invalid/data-invalid.

it('D862Y keeps the red star out of the accessible name and styles invalid controls from their state only',()=>{
 expect(requiredLabelClass).toContain("after:content-['*'_/_'']");expect(requiredLabelClass).toContain('after:text-destructive');
 // Bordure et anneau rouges seulement quand le champ est marqué invalide : la classe peut rester posée en permanence.
 for(const token of invalidControlClass.split(' '))expect(token).toMatch(/^(aria-\[invalid=true\]|data-\[invalid=true\]):/);
 expect(invalidControlClass).toContain('aria-[invalid=true]:border-destructive');expect(invalidControlClass).toContain('data-[invalid=true]:ring-destructive/15');
 render(<><label htmlFor="motif" className={requiredLabelClass}>Motif</label><input id="motif" aria-required="true"/><RequiredLegend/></>);
 expect(screen.getByRole('textbox',{name:'Motif'})).toBeRequired();
 // La légende visuelle de l’étoile n’est pas lue : l’information passe par aria-required.
 expect(screen.getByText('obligatoire').closest('[aria-hidden="true"]')).not.toBeNull();
});

it('D862Y shows a field message and a summary only when something is to be checked',()=>{
 const {rerender}=render(<><input aria-label="Nom" aria-invalid="true" aria-describedby="nom-erreur"/><FieldError id="nom-erreur">Indiquez le nom.</FieldError><ValidationSummary labels={['Nom','Email']}/></>);
 expect(screen.getByRole('textbox',{name:'Nom'})).toHaveAccessibleDescription('Indiquez le nom.');
 expect(screen.getByRole('alert')).toHaveTextContent('À vérifier : Nom, Email.');
 rerender(<ValidationSummary labels={[]}/>);expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('D862Y brings the first visible invalid field into view and focuses it, without animation when motion is reduced',()=>{
 render(<div data-testid="form"><div hidden><input aria-label="Replié" aria-invalid="true"/></div><input aria-label="Correct"/><button type="button" data-invalid="true">Espace</button><input aria-label="Motif" aria-invalid="true"/></div>);
 const scroll=vi.fn();Element.prototype.scrollIntoView=scroll;
 vi.stubGlobal('matchMedia',vi.fn().mockReturnValue({matches:true}));
 focusFirstInvalid(screen.getByTestId('form'));
 expect(screen.getByRole('button',{name:'Espace'})).toHaveFocus();expect(scroll).toHaveBeenCalledWith({block:'center',behavior:'auto'});
 vi.stubGlobal('matchMedia',vi.fn().mockReturnValue({matches:false}));
 focusFirstInvalid(screen.getByTestId('form'));expect(scroll).toHaveBeenLastCalledWith({block:'center',behavior:'smooth'});
 focusFirstInvalid(null);
 vi.unstubAllGlobals();
});

it('D862Y marks a required menu and date picker without changing their accessible names',()=>{
 render(<>
  <MenuSelect label="Espace du patient" value="" required invalid describedBy="espace-erreur" options={[{value:'',label:'Choisir'},{value:'a',label:'Dr A'}]} onChange={vi.fn()}/><p id="espace-erreur">Choisissez l’espace du patient.</p>
  <CivilDatePicker label="Date du rendez-vous" value={null} required invalid describedBy="date-erreur" onChange={vi.fn()}/><p id="date-erreur">Choisissez une date.</p>
  <MenuSelect label="Civilité" value="" options={[{value:'',label:'Non renseignée'}]} onChange={vi.fn()}/>
 </>);
 const space=screen.getByRole('button',{name:'Espace du patient'}),date=screen.getByRole('button',{name:'Date du rendez-vous'}),civility=screen.getByRole('button',{name:'Civilité'});
 // Un bouton n’accepte pas aria-required : « Obligatoire » passe en description, avant le message d’erreur.
 expect(space).toHaveAccessibleDescription('Obligatoire Choisissez l’espace du patient.');expect(space).toHaveAttribute('data-invalid','true');
 expect(date).toHaveAccessibleDescription('Obligatoire Choisissez une date.');expect(date).toHaveAttribute('data-invalid','true');
 expect(screen.getByText('Espace du patient')).toHaveClass('after:text-destructive');expect(screen.getByText('Date du rendez-vous')).toHaveClass('after:text-destructive');
 expect(civility).not.toHaveAttribute('data-invalid');expect(civility).not.toHaveAttribute('aria-describedby');expect(screen.getByText('Civilité')).not.toHaveClass('after:text-destructive');
});

it('D862Y shows an error found on save under the birth date, the typed-date message staying first',()=>{
 const {rerender}=render(<BirthDateInput value={null} onChange={vi.fn()} error="Cette date est dans le futur."/>);
 const input=screen.getByLabelText('Date de naissance');
 expect(input).toHaveAttribute('aria-invalid','true');expect(input).toHaveAccessibleDescription('Cette date est dans le futur.');
 fireEvent.change(input,{target:{value:'31/02/2000'}});expect(input).toHaveAccessibleDescription('Date invalide : vérifiez le jour, le mois et l’année.');
 rerender(<BirthDateInput value="2000-02-29" onChange={vi.fn()}/>);fireEvent.change(input,{target:{value:'29/02/2000'}});
 expect(input).not.toHaveAttribute('aria-invalid');
});
it('D1065Y : chaque libellé du récapitulatif reste d’un tenant (aucun mot seul en fin de ligne), le texte lu ne change pas',()=>{
 // Avant : « Espace du patient, Nom du / patient. » au téléphone ; après : chaque libellé insécable, le dernier avec son point.
 render(<ValidationSummary labels={['Espace du patient','Nom du patient']}/>);
 const alerte=screen.getByRole('alert');expect(alerte).toHaveTextContent('À vérifier : Espace du patient, Nom du patient.');
 expect([...alerte.querySelectorAll('.whitespace-nowrap')].map(n=>n.textContent)).toEqual(['Espace du patient','Nom du patient.']);
});
