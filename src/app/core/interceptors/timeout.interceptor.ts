import {Injectable, InjectionToken} from '@angular/core';
import {HttpHandlerFn, HttpInterceptorFn, HttpRequest} from '@angular/common/http';
import {timeout} from 'rxjs';

export const TIMEOUT = new InjectionToken<number>('defaultTimeout');

export const timeoutInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {

    const timeoutValue = req.headers.get('timeout') || TIMEOUT;
    const timeoutValueNumeric = Number(timeoutValue);
    return next(req).pipe(timeout(timeoutValueNumeric));
}
