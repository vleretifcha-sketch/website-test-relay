import {useClinic, resolveAvatarUrl, AVATARS} from '@/hooks/useClinic';
import {useSuivi} from '@/hooks/useSuivi';
import {RelaySidebarView, type RelaySidebarViewProps} from './RelaySidebarView';

/** Historical data adapter; the API workspace imports only the shared presentation. */
export function RelaySidebar(props:RelaySidebarViewProps){
 const {clinic}=useClinic();
 const {attenteCount}=useSuivi(props.clinicId);
 return <RelaySidebarView {...props} clinicName={clinic?.name?.trim()||props.clinicName} avatarSrc={resolveAvatarUrl(clinic?.avatar_url)??AVATARS[0].url} attenteCount={attenteCount}/>;
}
