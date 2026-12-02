export const partnerPortal = '/cuenta/aliados';

export function accountDestination(purpose: unknown) {
  return purpose === 'aliados' ? partnerPortal : '/cuenta';
}
