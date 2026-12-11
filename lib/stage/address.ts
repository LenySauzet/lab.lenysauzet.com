import { decode, encode, matchPreset, type AnyValues, type Params } from '@lab/kit';

export const read = (params: Params, search: string) => decode(params, new URLSearchParams(search)).values;

export function write(params: Params, values: AnyValues) {
  const query = encode(params, values, matchPreset(params, values)).toString();
  const url = `${location.pathname}${query ? `?${query}` : ''}${location.hash}`;
  history.replaceState(history.state, '', url);
}
