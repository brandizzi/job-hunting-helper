import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Lets anyone use an endpoint, or all those of a controller. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
