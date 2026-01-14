import type { NextFunction, Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';

export function asyncHandler<
    P = ParamsDictionary,
    ResponseBody = unknown,
    RequestBody = unknown,
    RequestQuery = ParsedQs,
    LocalsObject extends Record<string, unknown> = Record<string, unknown>,
>(
    function_: (
        req: Request<P, ResponseBody, RequestBody, RequestQuery, LocalsObject>,
        res: Response<ResponseBody, LocalsObject>,
    ) => Promise<void>,
): (
    req: Request<P, ResponseBody, RequestBody, RequestQuery, LocalsObject>,
    res: Response<ResponseBody, LocalsObject>,
    next: NextFunction,
) => Promise<void> {
    return async function (
        req: Request<P, ResponseBody, RequestBody, RequestQuery, LocalsObject>,
        res: Response<ResponseBody, LocalsObject>,
        next: NextFunction,
    ): Promise<void> {
        try {
            await function_(req, res);
        } catch (error) {
            next(error);
        }
    };
}
