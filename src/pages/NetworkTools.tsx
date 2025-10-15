import React, { useState } from 'react';
import { Network, Copy, Check, Terminal, Wifi, Globe, Shield, Users } from 'lucide-react';
import toast from 'react-hot-toast';

interface Command {
  command: string;
  purpose: string;
  tips: string;
}

interface CommandCategory {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  commands: Command[];
}

const NetworkTools: React.FC = () => {
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const commandCategories: CommandCategory[] = [
    {
      title: 'IPCONFIG Commands',
      description: 'Network configuration and troubleshooting commands',
      icon: Network,
      commands: [
        {
          command: 'ipconfig',
          purpose: 'Display basic IP address, Subnet Mask, and Default Gateway for all adapters.',
          tips: 'Use this first for a quick network overview.'
        },
        {
          command: 'ipconfig /all',
          purpose: 'Display full configuration details (MAC Address, DHCP info, DNS servers, etc.).',
          tips: 'Essential for in-depth troubleshooting or documentation.'
        },
        {
          command: 'ipconfig /release',
          purpose: 'Release the current IP address from the DHCP server.',
          tips: 'Use before /renew if you suspect a stuck/bad IP.'
        },
        {
          command: 'ipconfig /renew',
          purpose: 'Request a new IP address from the DHCP server.',
          tips: 'Often fixes connectivity issues after a network change.'
        },
        {
          command: 'ipconfig /flushdns',
          purpose: 'Clear the DNS Resolver Cache.',
          tips: 'Fixes issues where an old or incorrect IP address is cached for a website/hostname.'
        }
      ]
    },
    {
      title: 'PING Commands',
      description: 'Network connectivity testing and latency measurement',
      icon: Wifi,
      commands: [
        {
          command: 'ping [IP Address/Hostname]',
          purpose: 'Send four small packets to test connectivity and measure latency (in ms).',
          tips: 'Ping your loopback (127.0.0.1) to check your network adapter, then your Default Gateway, then an external IP (8.8.8.8) to isolate the issue.'
        },
        {
          command: 'ping -t [IP Address/Hostname]',
          purpose: 'Ping the target continuously until manually stopped (Ctrl+C).',
          tips: 'Useful for monitoring an unstable connection for packet loss or intermittent drops.'
        },
        {
          command: 'ping -n [count] [IP]',
          purpose: 'Specify the number of echo requests to send (e.g., ping -n 10 8.8.8.8).',
          tips: 'Use to send more than the default 4 packets for a more thorough test.'
        },
        {
          command: 'ping -a [IP Address]',
          purpose: 'Resolve the hostname of the target IP address.',
          tips: 'Helps verify DNS resolution is working when you only have the IP.'
        }
      ]
    },
    {
      title: 'NSLOOKUP Commands',
      description: 'DNS resolution and domain information queries',
      icon: Globe,
      commands: [
        {
          command: 'nslookup [domain]',
          purpose: 'Query DNS servers to resolve domain names to IP addresses.',
          tips: 'Use to verify DNS resolution is working correctly for a specific domain.'
        },
        {
          command: 'nslookup [IP address]',
          purpose: 'Perform reverse DNS lookup to find the domain name for an IP address.',
          tips: 'Helpful for identifying what domain an IP address belongs to.'
        },
        {
          command: 'nslookup -type=mx [domain]',
          purpose: 'Query for Mail Exchange (MX) records of a domain.',
          tips: 'Useful for email server configuration and troubleshooting.'
        },
        {
          command: 'nslookup -type=ns [domain]',
          purpose: 'Query for Name Server (NS) records of a domain.',
          tips: 'Shows which DNS servers are authoritative for the domain.'
        }
      ]
    },
    {
      title: 'NETSTAT Commands',
      description: 'Network connections and port monitoring',
      icon: Terminal,
      commands: [
        {
          command: 'netstat -an',
          purpose: 'Display all active network connections and listening ports.',
          tips: 'Shows all connections in numerical format (no hostname resolution).'
        },
        {
          command: 'netstat -rn',
          purpose: 'Display the routing table.',
          tips: 'Shows how network traffic is routed from your computer.'
        },
        {
          command: 'netstat -b',
          purpose: 'Display the executable involved in creating each connection.',
          tips: 'Useful for identifying which programs are using network connections.'
        },
        {
          command: 'netstat -s',
          purpose: 'Display protocol statistics.',
          tips: 'Shows detailed statistics for TCP, UDP, ICMP, and IP protocols.'
        }
      ]
    },
    {
      title: 'TRACERT Commands',
      description: 'Network path tracing and latency analysis',
      icon: Shield,
      commands: [
        {
          command: 'tracert [hostname/IP]',
          purpose: 'Trace the route packets take to reach a destination.',
          tips: 'Shows each hop along the path and the time taken to reach each hop.'
        },
        {
          command: 'tracert -d [hostname/IP]',
          purpose: 'Trace route without resolving hostnames (faster).',
          tips: 'Use when you only need IP addresses and want faster results.'
        },
        {
          command: 'tracert -h [max_hops] [hostname/IP]',
          purpose: 'Set maximum number of hops for the trace.',
          tips: 'Useful for limiting the trace to a specific number of hops.'
        }
      ]
    }
  ];

  const handleCopyCommand = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedCommand(command);
      toast.success('Command copied to clipboard');
      setTimeout(() => setCopiedCommand(null), 2000);
    } catch (error) {
      console.error('Failed to copy command:', error);
      toast.error('Failed to copy command');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Network Terminal Tools</h1>
        <p className="text-secondary-600 mt-1">
          Quick reference for essential network troubleshooting commands
        </p>
      </div>

      {/* Quick Tips */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-primary-900 mb-2">Quick Troubleshooting Tips</h2>
        <ul className="text-sm text-primary-800 space-y-1">
          <li>• Start with <code className="bg-primary-100 px-1 rounded">ipconfig</code> to get a network overview</li>
          <li>• Test connectivity with <code className="bg-primary-100 px-1 rounded">ping 127.0.0.1</code> (local), then your gateway, then external IPs</li>
          <li>• Use <code className="bg-primary-100 px-1 rounded">ipconfig /flushdns</code> to clear DNS cache</li>
          <li>• Run <code className="bg-primary-100 px-1 rounded">ipconfig /release</code> then <code className="bg-primary-100 px-1 rounded">ipconfig /renew</code> to refresh IP</li>
        </ul>
      </div>

      {/* Command Categories */}
      <div className="space-y-8">
        {commandCategories.map((category, categoryIndex) => (
          <div key={categoryIndex} className="card">
            <div className="flex items-center mb-6">
              <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
                <category.icon className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-secondary-900">{category.title}</h2>
                <p className="text-secondary-600">{category.description}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-secondary-200">
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Command</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Purpose / Description</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Tips & Tricks</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700 w-20">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {category.commands.map((cmd, cmdIndex) => (
                    <tr key={cmdIndex} className="border-b border-secondary-100 hover:bg-secondary-50">
                      <td className="py-4 px-4">
                        <code className="bg-secondary-100 text-secondary-800 px-2 py-1 rounded text-sm font-mono">
                          {cmd.command}
                        </code>
                      </td>
                      <td className="py-4 px-4 text-sm text-secondary-700">
                        {cmd.purpose}
                      </td>
                      <td className="py-4 px-4 text-sm text-secondary-600">
                        {cmd.tips}
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleCopyCommand(cmd.command)}
                          className="text-secondary-400 hover:text-primary-600 transition-colors"
                          title="Copy command"
                        >
                          {copiedCommand === cmd.command ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* User Management Commands */}
      <div className="card">
        <div className="flex items-center mb-6">
          <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
            <Users className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-secondary-900">User Management Commands</h2>
            <p className="text-secondary-600">Windows user account and administrator management</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-secondary-200">
                <th className="text-left py-3 px-4 font-medium text-secondary-700">Command</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-700">Purpose / Description</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-700">Examples</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-700 w-20">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                <td className="py-4 px-4">
                  <code className="bg-secondary-100 text-secondary-800 px-2 py-1 rounded text-sm font-mono">
                    net user [name] [password] /add
                  </code>
                </td>
                <td className="py-4 px-4 text-sm text-secondary-700">
                  Create a new user account with specified username and password.
                </td>
                <td className="py-4 px-4 text-sm text-secondary-600">
                  <code className="bg-white px-1 rounded">net user john secret123 /add</code>
                </td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleCopyCommand('net user [name] [password] /add')}
                    className="text-secondary-400 hover:text-primary-600 transition-colors"
                    title="Copy command"
                  >
                    {copiedCommand === 'net user [name] [password] /add' ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </td>
              </tr>
              <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                <td className="py-4 px-4">
                  <code className="bg-secondary-100 text-secondary-800 px-2 py-1 rounded text-sm font-mono">
                    net localgroup administrators [name] /add
                  </code>
                </td>
                <td className="py-4 px-4 text-sm text-secondary-700">
                  Add a user to the administrators group.
                </td>
                <td className="py-4 px-4 text-sm text-secondary-600">
                  <code className="bg-white px-1 rounded">net localgroup administrators john /add</code>
                </td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleCopyCommand('net localgroup administrators [name] /add')}
                    className="text-secondary-400 hover:text-primary-600 transition-colors"
                    title="Copy command"
                  >
                    {copiedCommand === 'net localgroup administrators [name] /add' ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </td>
              </tr>
              <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                <td className="py-4 px-4">
                  <code className="bg-secondary-100 text-secondary-800 px-2 py-1 rounded text-sm font-mono">
                    net user
                  </code>
                </td>
                <td className="py-4 px-4 text-sm text-secondary-700">
                  List all user accounts on the system.
                </td>
                <td className="py-4 px-4 text-sm text-secondary-600">
                  <code className="bg-white px-1 rounded">net user</code>
                </td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleCopyCommand('net user')}
                    className="text-secondary-400 hover:text-primary-600 transition-colors"
                    title="Copy command"
                  >
                    {copiedCommand === 'net user' ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </td>
              </tr>
              <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                <td className="py-4 px-4">
                  <code className="bg-secondary-100 text-secondary-800 px-2 py-1 rounded text-sm font-mono">
                    net user [name] /delete
                  </code>
                </td>
                <td className="py-4 px-4 text-sm text-secondary-700">
                  Delete a user account from the system.
                </td>
                <td className="py-4 px-4 text-sm text-secondary-600">
                  <code className="bg-white px-1 rounded">net user john /delete</code>
                </td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleCopyCommand('net user [name] /delete')}
                    className="text-secondary-400 hover:text-primary-600 transition-colors"
                    title="Copy command"
                  >
                    {copiedCommand === 'net user [name] /delete' ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Firewall Commands */}
      <div className="card">
        <div className="flex items-center mb-6">
          <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
            <Shield className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-secondary-900">Firewall Commands</h2>
            <p className="text-secondary-600">Windows Firewall management and port configuration</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-secondary-200">
                <th className="text-left py-3 px-4 font-medium text-secondary-700">Command</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-700">Purpose / Description</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-700">Examples</th>
                <th className="text-left py-3 px-4 font-medium text-secondary-700 w-20">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                <td className="py-4 px-4">
                  <code className="bg-secondary-100 text-secondary-800 px-2 py-1 rounded text-sm font-mono">
                    netsh advfirewall firewall add rule name="[name]" dir=in action=allow remoteip=[IP] enable=yes
                  </code>
                </td>
                <td className="py-4 px-4 text-sm text-secondary-700">
                  Add a firewall rule to allow traffic from a specific IP address.
                </td>
                <td className="py-4 px-4 text-sm text-secondary-600">
                  <code className="bg-white px-1 rounded">netsh advfirewall firewall add rule name="Encoder 1" dir=in action=allow remoteip=192.168.1.100 enable=yes</code>
                </td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleCopyCommand('netsh advfirewall firewall add rule name="[name]" dir=in action=allow remoteip=[IP] enable=yes')}
                    className="text-secondary-400 hover:text-primary-600 transition-colors"
                    title="Copy command"
                  >
                    {copiedCommand === 'netsh advfirewall firewall add rule name="[name]" dir=in action=allow remoteip=[IP] enable=yes' ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </td>
              </tr>
              <tr className="border-b border-secondary-100 hover:bg-secondary-50">
                <td className="py-4 px-4">
                  <code className="bg-secondary-100 text-secondary-800 px-2 py-1 rounded text-sm font-mono">
                    netsh advfirewall firewall add rule name="[name]" dir=in action=allow protocol=TCP remoteip=[IP] localport=[PORT] enable=yes
                  </code>
                </td>
                <td className="py-4 px-4 text-sm text-secondary-700">
                  Allow a specific port from a specific IP address.
                </td>
                <td className="py-4 px-4 text-sm text-secondary-600">
                  <code className="bg-white px-1 rounded">netsh advfirewall firewall add rule name="Allow HTTP" dir=in action=allow protocol=TCP remoteip=192.168.1.100 localport=80 enable=yes</code>
                </td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleCopyCommand('netsh advfirewall firewall add rule name="[name]" dir=in action=allow protocol=TCP remoteip=[IP] localport=[PORT] enable=yes')}
                    className="text-secondary-400 hover:text-primary-600 transition-colors"
                    title="Copy command"
                  >
                    {copiedCommand === 'netsh advfirewall firewall add rule name="[name]" dir=in action=allow protocol=TCP remoteip=[IP] localport=[PORT] enable=yes' ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Resources */}
      <div className="card bg-secondary-50">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Additional Resources</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-medium text-secondary-700 mb-2">Common IP Addresses</h3>
            <ul className="space-y-1 text-secondary-600">
              <li><code className="bg-white px-1 rounded">127.0.0.1</code> - Localhost (loopback)</li>
              <li><code className="bg-white px-1 rounded">8.8.8.8</code> - Google DNS</li>
              <li><code className="bg-white px-1 rounded">1.1.1.1</code> - Cloudflare DNS</li>
              <li><code className="bg-white px-1 rounded">192.168.1.1</code> - Common router IP</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-secondary-700 mb-2">Troubleshooting Order</h3>
            <ol className="space-y-1 text-secondary-600 list-decimal list-inside">
              <li>Check local connectivity (ping 127.0.0.1)</li>
              <li>Check gateway connectivity</li>
              <li>Test external connectivity (ping 8.8.8.8)</li>
              <li>Test DNS resolution (ping google.com)</li>
              <li>Check network configuration (ipconfig /all)</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkTools;
