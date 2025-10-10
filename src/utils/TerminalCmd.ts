//Termindal Commands and their outputs
export interface TerminalCmd {
  cmd: string;
  output: string | (() => string);
}

// -------------------------
// Dynamic helpers
// Returns a number in [0, 1)
const secureRandom = (): number => {
  const array = new Uint32Array(1)
  globalThis.crypto.getRandomValues(array)
  return array[0] / (0xffffffff + 1)
}

// Returns an integer in [0, max)
const secureRandomInt = (max: number): number => Math.floor(secureRandom() * max)

// CMD date
function getDateString() {
  const now = new Date()
  return now
    .toLocaleString('en-GB', {
      weekday: 'short',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      year: 'numeric',
      timeZoneName: 'short',
    })
    .replace(',', '')
}

// CMD uptime
function getUptimeString() {
  const now = new Date()
  const timeStr = now.toLocaleTimeString('en-GB', { hour12: false })
  const days = secureRandomInt(100) + 1
  const hours = secureRandomInt(24)
  const mins = secureRandomInt(60)
  const users = secureRandomInt(10) + 1
  const randLoad = () => (secureRandom() * 2).toFixed(2)
  return `${timeStr} up ${days} days, ${hours}:${mins
    .toString()
    .padStart(2, '0')}, ${users} users, load average: ${randLoad()}, ${randLoad()}, ${randLoad()}`
}

// CMD free -h (Memory)
function getMemoryStats() {
  const total = 196
  const used = secureRandomInt(80) + 20
  const free = total - used
  const swapTotal = 32
  const swapUsed = secureRandomInt(5)
  const swapFree = swapTotal - swapUsed
  return `               total        used        free      shared  buff/cache   available
Mem:           ${total}Gi       ${used}Gi      ${free}Gi       1.2Gi       30Gi       ${free + 30}Gi
Swap:           ${swapTotal}Gi        ${swapUsed}Gi        ${swapFree}Gi`
}

// CMD top -bn1 | head -20
function getTop() {
  return `top - ${getUptimeString()}
Tasks: 192 total,   1 running, 191 sleeping,   0 stopped,   0 zombie
%Cpu(s):  2.3 us,  1.1 sy,  0.0 ni, 96.4 id,  0.1 wa,  0.0 hi,  0.1 si,  0.0 st
MiB Mem : 196608.0 total, 120832.0 free,  65536.0 used,  10240.0 buff/cache
MiB Swap:  32768.0 total,  32768.0 free,      0.0 used. 178432.0 avail Mem

    PID USER      PR  NI    VIRT      RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   2341 user      20   0 24532452  412384  151232 S   5.9   0.2   3:24.67 Web Content
   1842 user      20   0 28234532  389456  187264 S   3.9   0.2   4:12.34 firefox
   3521 root      20   0  1325184   12456   8932 S   2.0   0.0   0:45.23 Xorg
   4102 user      20   0  2845672  198432   89456 S   1.3   0.1   1:23.45 code
    967 root      20   0   456732   23456   12344 S   0.7   0.0   0:12.34 dockerd
   1234 user      20   0   823456   67832   34567 S   0.3   0.0   0:34.56 gnome-shell`
}

// CMD vmstat 1 5
function getVmstat() {
  const r = () => secureRandomInt(5)
  const b = () => secureRandomInt(2)
  const free = 18600000
  const buff = 1060000
  const cache = 37760000
  return `procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd       free     buff    cache   si   so    bi    bo   in   cs us sy id wa st
${r()}  ${b()} 1013248 ${free} ${buff} ${cache}    0    0    11    15    1    1  1  1 99  0  0
${r()}  ${b()} 1013248 ${free} ${buff} ${cache}    0    0     0     0 3297 3758  1  1 98  0  0
${r()}  ${b()} 1013248 ${free} ${buff} ${cache}    0    0     0     4 3062 3591  1  1 99  0  0`
}

// Terminal commands and outputs
export const commands: TerminalCmd[] = [
  { cmd: 'date', output: () => getDateString() },
  { cmd: 'uptime', output: () => getUptimeString() },
  { cmd: 'top -bn1 | head -20', output: () => getTop() },
  { cmd: 'free -h', output: () => getMemoryStats() },
  { cmd: 'vmstat 1 5', output: () => getVmstat() },

  {
    cmd: 'ls -l /',
    output: `total 2808
drwxr-xr-x   3 root root    4096 Sep 24 14:57 Docker
dr-xr-xr-x   2 root root    4096 Oct  2  2024 afs
lrwxrwxrwx   1 root root       7 Oct  2  2024 bin -> usr/bin
dr-xr-xr-x   4 root root    4096 Oct  2  2024 boot
drwxr-xr-x  11 root root    3420 Oct  2 08:39 dev
drwxr-xr-x 132 root root   12288 Oct  2 08:40 etc
drwxr-xr-x   3 root root    4096 Oct  2  2024 home
-rwxrwxrwx   1 root root 2735264 Aug  6 20:54 init
lrwxrwxrwx   1 root root       7 Oct  2  2024 lib -> usr/lib
lrwxrwxrwx   1 root root       9 Oct  2  2024 lib64 -> usr/lib64
drwx------   2 root root   16384 Dec  6  2023 lost+found
drwxr-xr-x   2 root root    4096 Oct  2  2024 media
drwxr-xr-x   5 root root    4096 Oct  2  2024 mnt
drwxr-xr-x   4 root root    4096 Oct  2  2024 opt
dr-xr-xr-x 316 root root       0 Oct  2 08:39 proc
dr-xr-x---   9 root root    4096 Oct  2 08:40 root
drwxr-xr-x  45 root root    1200 Oct  2 08:41 run
lrwxrwxrwx   1 root root       8 Oct  2  2024 sbin -> usr/sbin
drwxr-xr-x   2 root root    4096 Oct  2  2024 srv
dr-xr-xr-x  13 root root       0 Oct  2 08:39 sys
drwxrwxrwt  77 root root   20480 Oct  2 09:10 tmp
drwxr-xr-x  12 root root    4096 Nov 21  2024 usr
drwxr-xr-x  21 root root    4096 Nov 21  2024 var`,
  },
  {
    cmd: 'ps aux | head -15',
    output: `USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root           1  0.0  0.1 169404 11844 ?        Ss   08:39   0:02 /sbin/init
root           2  0.0  0.0      0     0 ?        S    08:39   0:00 [kthreadd]
root         532  0.0  0.2  50692 20156 ?        S<s  08:39   0:00 /lib/systemd/systemd-journald
root         563  0.0  0.0  22812  6644 ?        Ss   08:39   0:00 /lib/systemd/systemd-udevd
systemd+     790  0.0  0.0  90736  6012 ?        Ssl  08:39   0:00 /lib/systemd/systemd-timesyncd
root         893  0.0  0.1 239280  8832 ?        Ssl  08:39   0:00 /usr/lib/accountsservice/accounts-daemon
message+     894  0.0  0.0   8544  4812 ?        Ss   08:39   0:00 /usr/bin/dbus-daemon --system
root         901  0.0  0.2  30112 17240 ?        Ss   08:39   0:00 /usr/bin/python3 /usr/bin/networkd-dispatcher
syslog       903  0.0  0.0 224344  4628 ?        Ssl  08:39   0:00 /usr/sbin/rsyslogd -n -iNONE
root         906  0.0  0.1  16776  8456 ?        Ss   08:39   0:00 /lib/systemd/systemd-logind
root         934  0.0  0.3 107984 25972 ?        Ssl  08:39   0:00 /usr/bin/python3 /usr/share/unattended-upgrades
root         942  0.0  0.5 1311040 41656 ?       Ssl  08:39   0:01 /usr/lib/snapd/snapd`,
  },
  {
    cmd: 'netstat -tuln | grep LISTEN',
    output: `tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN
tcp        0      0 127.0.0.1:3306          0.0.0.0:*               LISTEN
tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN
tcp        0      0 0.0.0.0:443             0.0.0.0:*               LISTEN
tcp6       0      0 :::22                   :::*                    LISTEN
tcp6       0      0 :::80                   :::*                    LISTEN
tcp6       0      0 :::443                  :::*                    LISTEN`,
  },
  {
    cmd: 'df -h',
    output: `Filesystem         Size  Used Avail Use% Mounted on
/dev/nvme0n1      5.0P  1.2P  3.8P  25% /
tmpfs              256G   1.2M  256G   1% /dev/shm
tmpfs              128G   1.8M  128G   1% /run
tmpfs              5.0M    4K  5.0M   1% /run/lock
/dev/nvme0n1p1     512G  61G  451G  12% /boot/efi
tmpfs               64G   12K   64G   1% /run/user/1000`,
  },
  {
    cmd: 'cat /proc/cpuinfo | grep "model name" | head -1',
    output: `model name	: AMD Ryzen Threadripper PRO 9995WX 96-Core Processor @ 2.50GHz (Turbo up to 5.40GHz)`,
  },
  {
    cmd: 'uname -a',
    output: `Linux terminal 5.14.0-284.el9.x86_64 #1 SMP Tue Sep 17 12:00:00 UTC 2025 x86_64 x86_64 x86_64 GNU/Linux`,
  },
  {
    cmd: 'whoami',
    output: `root`,
  },
  {
    cmd: 'pwd',
    output: `/root`,
  },
  {
    cmd: 'cat /etc/os-release | head -5',
    output: `NAME="Red Hat Enterprise Linux"
VERSION="9.3 (Plow)"
ID="rhel"
ID_LIKE="fedora"
VERSION_ID="9.3"`,
  },
  {
    cmd: 'systemctl status ssh --no-pager',
    output: `● sshd.service - OpenSSH server daemon
     Loaded: loaded (/usr/lib/systemd/system/sshd.service; enabled; preset: enabled)
     Active: active (running) since Tue 2025-09-23 11:45:13 BST; 1 week 1 day ago
       Docs: man:sshd(8)
             man:sshd_config(5)
   Main PID: 3668235 (sshd)
      Tasks: 1 (limit: 405552)
     Memory: 4.1M
        CPU: 469ms
     CGroup: /system.slice/sshd.service
             └─3668235 "sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups"`,
  },
  {
    cmd: 'docker ps',
    output: `CONTAINER ID   IMAGE          COMMAND                  CREATED        STATUS        PORTS                    NAMES
a3f829bc4e12   nginx:latest   "/docker-entrypoint.…"   2 days ago     Up 2 days     0.0.0.0:8080->80/tcp    web-server
7d2b45f8c901   redis:alpine   "docker-entrypoint.s…"   3 days ago     Up 3 days     0.0.0.0:6379->6379/tcp  redis-cache
e9c1234a5678   postgres:14    "docker-entrypoint.s…"   5 days ago     Up 5 days     0.0.0.0:5432->5432/tcp  postgres-db`,
  },

  {
    cmd: 'hostnamectl',
    output: `   Static hostname: odyssey-studio
         Icon name: computer-server
           Chassis: server
        Machine ID: a1b2c3d4e5f6
           Boot ID: 1a2b3c4d5e6f
  Operating System: Red Hat Enterprise Linux 9.3 (Plow)
       Kernel: Linux 5.14.0-284.el9.x86_64
         Architecture: x86-64`,
  },

  {
    cmd: 'cat /etc/hostname',
    output: `odyssey-studio`,
  },

  {
    cmd: 'lsb_release -a',
    output: `LSB Version:    :core-9.3-amd64:core-9.3-noarch
Distributor ID: RedHatEnterpriseServer
Description:    Red Hat Enterprise Linux 9.3 (Plow)
Release:        9.3
Codename:       Plow`,
  },
  {
    cmd: 'lscpu',
    output: `Architecture:        x86_64
CPU op-mode(s):      32-bit, 64-bit
Byte Order:          Little Endian
CPU(s):              192
On-line CPU(s) list: 0-191
Thread(s) per core:  2
Core(s) per socket:  96
Socket(s):           1
Vendor ID:           AuthenticAMD
Model name:          AMD Ryzen Threadripper PRO 9995WX
CPU MHz:             2500.000
CPU max MHz:         5400.0000
L1d cache:           32K
L2 cache:            512K
L3 cache:            512M
Flags:               fpu vme de pse tsc ...`,
  },
  {
    cmd: 'systemctl list-units --type=service --state=running',
    output: `sshd.service        loaded active running OpenSSH server daemon
docker.service      loaded active running Docker Application Container Engine
NetworkManager.service loaded active running Network Manager
firewalld.service   loaded active running firewalld - dynamic firewall daemon`,
  },

  {
    cmd: 'journalctl -n 5',
    output: `Oct 02 09:00:01 terminal systemd[1]: Started OpenSSH server daemon.
Oct 02 09:00:03 terminal kernel: CPU0: Threadripper PRO online
Oct 02 09:01:00 terminal systemd[1]: Started Docker Application Container Engine.`,
  },
  {
    cmd: 'ping -c 3 8.8.8.8',
    output: `PING 8.8.8.8 (8.8.8.8) 56(84) bytes of data.
64 bytes from 8.8.8.8: icmp_seq=1 ttl=128 time=12.3 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=128 time=12.1 ms
64 bytes from 8.8.8.8: icmp_seq=3 ttl=128 time=12.0 ms
--- 8.8.8.8 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms`,
  },
  {
    cmd: 'ip a',
    output: `2: eno1: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether aa:bb:cc:dd:ee:ff brd ff:ff:ff:ff:ff:ff
    inet 192.168.1.100/24 brd 192.168.1.255 scope global eno1
    inet6 fe80::a00:27ff:fe4e:66a1/64 scope link`,
  },
]
