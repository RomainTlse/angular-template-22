import { type CanActivateChildFn } from '@angular/router';

// Point d'extension : guards appliqués à toutes les pages fonctionnelles (pas à la page 404).
export const pageGuards: CanActivateChildFn[] = [];
