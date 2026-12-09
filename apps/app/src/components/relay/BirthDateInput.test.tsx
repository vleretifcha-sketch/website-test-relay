import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {BirthDateInput} from './BirthDateInput';
afterEach(cleanup);
// D485Y : naissance saisie au clavier, sans molettes.
it('masks typed digits as JJ/MM/AAAA and emits a civil ISO date',()=>{
 const change=vi.fn();render(<BirthDateInput value={null} onChange={change}/>);
 const input=screen.getByLabelText('Date de naissance');
 expect(input).toHaveAttribute('inputmode','numeric');expect(input).toHaveAttribute('placeholder','JJ/MM/AAAA');
 fireEvent.change(input,{target:{value:'1'}});expect(input).toHaveValue('1');
 fireEvent.change(input,{target:{value:'12'}});expect(input).toHaveValue('12/');
 fireEvent.change(input,{target:{value:'12/0419'}});expect(input).toHaveValue('12/04/19');
 fireEvent.change(input,{target:{value:'12/04/1990'}});expect(input).toHaveValue('12/04/1990');
 expect(change).toHaveBeenLastCalledWith('1990-04-12');
});
it('moves on after an impossible first digit and accepts a pasted ISO date',()=>{
 const change=vi.fn();render(<BirthDateInput value={null} onChange={change}/>);
 const input=screen.getByLabelText('Date de naissance');
 fireEvent.change(input,{target:{value:'5'}});expect(input).toHaveValue('05/');
 fireEvent.change(input,{target:{value:'05/3'}});expect(input).toHaveValue('05/03/');
 fireEvent.change(input,{target:{value:'1957-03-05'}});expect(input).toHaveValue('05/03/1957');expect(change).toHaveBeenLastCalledWith('1957-03-05');
});
it('flags impossible, future or incomplete dates without hiding the typed value',()=>{
 const change=vi.fn();render(<BirthDateInput value={null} onChange={change}/>);
 const input=screen.getByLabelText('Date de naissance');
 fireEvent.change(input,{target:{value:'31/02/2000'}});expect(input).toHaveAttribute('aria-invalid','true');expect(screen.getByText(/Date invalide/)).toBeInTheDocument();expect(change).toHaveBeenLastCalledWith('2000-02-31');
 fireEvent.change(input,{target:{value:'01/01/2999'}});expect(screen.getByText('Cette date est dans le futur.')).toBeInTheDocument();
 fireEvent.change(input,{target:{value:'01/01'}});fireEvent.blur(input);expect(screen.getByText(/Date incomplète/)).toBeInTheDocument();
 fireEvent.change(input,{target:{value:''}});expect(change).toHaveBeenLastCalledWith(null);expect(input).not.toHaveAttribute('aria-invalid');
});
it('follows a value replaced from outside',()=>{
 const view=render(<BirthDateInput value="2000-02-29" onChange={vi.fn()}/>);
 expect(screen.getByLabelText('Date de naissance')).toHaveValue('29/02/2000');
 view.rerender(<BirthDateInput value={null} onChange={vi.fn()}/>);expect(screen.getByLabelText('Date de naissance')).toHaveValue('');
});
