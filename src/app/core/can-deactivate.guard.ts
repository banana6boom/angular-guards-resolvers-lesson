import { CanDeactivateFn } from '@angular/router';
import type { CanDeactivateComponent } from '../pages/can-deactivate/can-deactivate';
import { demoLog } from './demo-log';

export const canDeactivate: CanDeactivateFn<CanDeactivateComponent> =
  (component, currentRoute, currentState, nextState) => {
    demoLog('canDeactivate', 'canDeactivate', 'уход разрешён?', component.isAllowedToLeave());

    if (!component.isAllowedToLeave()) {
      return component.confirm(); // ваши методы, не API Angular
    }

    return true;
  };
