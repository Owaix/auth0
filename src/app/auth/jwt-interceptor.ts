import { HttpInterceptorFn } from '@angular/common/http';
import { appEnv } from '../config';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  try {
    const token = localStorage.getItem(appEnv.storage.backendJwtKey);
    const isApiRequest = req.url.startsWith(appEnv.api.baseUrl);

    if (token && isApiRequest) {
      const authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      return next(authReq);
    }
    return next(req);
  } catch {
    return next(req);
  }
};
