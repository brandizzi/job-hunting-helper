import { addressGroup } from './address-group.ts';

describe('addressGroup', () => {
  it.each([
    ['an IPv4 address', '203.0.113.7', '203.0.113.7'],
    ['an IPv4 address shown as IPv6', '::ffff:203.0.113.7', '203.0.113.7'],
    ['a full address', '2001:db8:1:2:3:4:5:6', '2001:db8:1:2::/64'],
    ['zeros at the end', '2001:db8::1', '2001:db8:0:0::/64'],
    ['zeros in the middle', '2001:db8:0:2::1', '2001:db8:0:2::/64'],
    ['another spelling', '2001:0DB8:0001:2::9', '2001:db8:1:2::/64'],
    ['a zone', 'fe80::1%eth0', 'fe80:0:0:0::/64'],
    ['the local address', '::1', '0:0:0:0::/64'],
  ])('handles %s', (_, address, group) => {
    expect(addressGroup(address)).toBe(group);
  });
});
