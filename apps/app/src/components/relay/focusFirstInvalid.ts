// D862Y : partie de la convention des champs obligatoires (requiredFields.tsx), hors module de composants (React Refresh).
/** Amène à l’écran puis donne le focus au premier champ à corriger (hors parties repliées), sans défilement animé si le
 *  mouvement est réduit. */
export function focusFirstInvalid(root:ParentNode|null|undefined){
  const target=[...(root?.querySelectorAll<HTMLElement>('[aria-invalid="true"],[data-invalid="true"]')??[])].find(element=>!element.closest('[hidden],[inert]'));
  if(!target)return;
  const reduced=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView?.({block:'center',behavior:reduced?'auto':'smooth'});
  target.focus({preventScroll:true});
}
