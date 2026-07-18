import { apiError } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
export async function POST(request: Request) {
  if (!(await getRequestContext(request))) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  return apiError('NOT_IN_MVP', 'Certification is not part of the production MVP.', 403);
}
