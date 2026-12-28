import { isIPv6 } from 'node:net';

/**
 * The part of an IP address that identifies a connection: all of an IPv4
 * address, but only the first 64 bits of an IPv6 one, since a single
 * connection can usually choose the rest freely.
 */
export function addressGroup(address: string): string {
  const [withoutZone = ''] = address.split('%');
  if (!isIPv6(withoutZone)) {
    return address;
  }
  // How a server that accepts both versions shows IPv4 addresses.
  const ipv4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(withoutZone)?.[1];
  if (ipv4) {
    return ipv4;
  }
  // URL gives each address a single spelling, without unneeded zeros.
  const normalized = new URL(`http://[${withoutZone}]`).hostname.slice(1, -1);
  const [start = '', end = ''] = normalized.split('::');
  const before = start.split(':').filter(Boolean);
  const after = end.split(':').filter(Boolean);
  const zeros = Array<string>(8 - before.length - after.length).fill('0');
  return `${[...before, ...zeros, ...after].slice(0, 4).join(':')}::/64`;
}
