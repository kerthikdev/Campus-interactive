export const NGINX_VERSION = '1.24.0-2ubuntu7';
export const PIN_NGINX = 'sudo apt install nginx=' + NGINX_VERSION;
export const CHECK_CONFIG_OWNER = 'dpkg -S /etc/nginx/nginx.conf';
export const CLEAN_WEB = 'sudo apt purge -y nginx && sudo apt autoremove -y';

const show = 'Read package metadata from APT, including the candidate version, architecture, dependency requirements and description.';
const update = 'Refresh the package lists and verify the signed repository metadata. The installed packages and their versions stay the same.';
const search = 'Search the cached package names and descriptions. The output can include both the main package and related packages.';
const verify = 'List the local package database, then filter its output to lines containing nginx. The ii status means the package is installed and configured.';
const which = 'Search PATH for an executable. The result tells you which file the shell will run.';
const info = 'Show the name, upstream version, distribution release and summary. The exact build depends on the enabled repositories.';
const install = 'Resolve dependencies from the repository. -y answers ordinary confirmation prompts automatically. This Ubuntu fixture enables and starts nginx during package configuration.';
const ownership = 'Ask the installed package database which package owns this exact path.';
const guide = (type, text, changes, commandGuide) => ({
  callout: { type, text }, changes: changes.map((label) => ({ op: '~', text: label })), commandGuide,
});

export const PACKAGE_GUIDES = {
  Packages: guide('key', 'A repository supplies packages and trusted metadata. The local package database records what was installed.',
    ['Identified the package family', 'Found the repository settings', 'Read a dependency in the index'], {
      'cat /etc/os-release | head -1': 'Read the distro’s OS metadata. The first line names this Ubuntu release.',
      'apt --version': 'Print the version of the high-level package manager.',
      'cat /etc/apt/sources.list.d/ubuntu.sources': 'Read a deb822 source definition. Signed-By names the keyring APT trusts for the source.',
      'apt show nginx': show,
      'dpkg --version': 'Print the version of the package tool used under APT to unpack and configure .deb archives.',
    }),
  'apt update & upgrade': guide('key', 'Hit means the cached metadata is current. Get means data was fetched. Ign means APT ignored that item or attempt, which can be normal for an optional file. Check the final status for errors.',
    ['Refreshed package lists with sudo', 'Compared available and installed versions', 'Reviewed a removal required for an upgrade'], {
      'apt update': 'APT cannot write the lists or acquire the lists lock as an unprivileged user, so it exits 100.',
      'sudo apt update': update,
      'apt list --upgradable': 'Show available upgrades for packages already installed. This is a read-only operation.',
      'sudo apt upgrade -y': 'Install eligible upgrades without removing installed packages. Review the plan before using -y, which automatically confirms it.',
      'sudo apt full-upgrade -y': 'Allow removals when required to complete the upgrade. The example removes a lab-only compatibility package.',
      'sudo apt-mark hold curl': 'Keep curl at its current version during normal upgrades. apt-mark unhold reverses the hold.',
      'apt-mark showhold': 'Display the packages currently held on this system.',
    }),
  'apt install': guide('tip', 'The example version is pinned to this lab’s repository snapshot. On a real host, check apt-cache policy first. The simulator accepts the default answer to a normal confirmation prompt.',
    ['Found nginx and its matching dependency', 'Previewed the install plan', 'Verified the installed executable and database'], {
      'apt search nginx': search,
      'apt show nginx': show,
      'apt-cache policy nginx': 'Compare the installed version and the candidate APT would choose.',
      'sudo apt install nginx-missing': 'An unavailable name exits 100. Check the spelling, refresh the index and confirm the required source is enabled.',
      'apt -s install nginx': 'Simulate the dependency plan using the current package index. No package or file is changed.',
      [PIN_NGINX]: 'Request this exact version. APT selects the matching nginx-common dependency and reports the additional package and download size before proceeding.',
      'sudo apt install -y nginx': install,
      'which nginx': which,
      'nginx -v': 'Run the installed nginx binary and print its version to standard error.',
      'dpkg -l | grep nginx': verify,
    }),
  'remove & purge': guide('warn', 'On Ubuntu, nginx-common owns /etc/nginx/nginx.conf. Purge the owning package to remove its managed configuration. In this lab the student’s separate web files under /var/www survive.',
    ['Located nginx files and their owners', 'Kept conffiles after an ordinary removal', 'Purged configuration and emptied the download cache'], {
      'dpkg -L nginx': 'List the file paths registered for the installed nginx package.',
      'dpkg -S /usr/sbin/nginx': ownership,
      [CHECK_CONFIG_OWNER]: ownership,
      'sudo apt remove nginx': 'Uninstall nginx while keeping configuration owned by nginx-common.',
      'ls /etc/nginx': 'Check whether the configuration directory still contains nginx.conf.',
      'sudo apt autoremove': 'Remove automatically installed dependencies that no installed package needs. Without --purge their conffiles can remain.',
      'dpkg -l nginx-common': 'Query nginx-common specifically. rc means removed with residual configuration files.',
      'sudo apt purge nginx nginx-common': 'Purge the named packages and their managed configuration. List nginx-common explicitly because it owns the configuration in Ubuntu.',
      'sudo apt autoclean': 'Drop cached .deb downloads that are no longer available in the current package index.',
      'sudo apt clean': 'Clear downloaded package archives. Installed files and package records stay in place.',
      'ls /var/cache/apt/archives': 'Inspect the download cache after cleaning it.',
      'cat /var/www/html/student.html': 'Read the sample user-managed page. It was never owned by the package.',
    }),
  'dnf, rpm & dpkg': guide('key', '<table class="package-tool-table"><thead><tr><th scope="col">Operation</th><th scope="col">Ubuntu</th><th scope="col">Rocky</th></tr></thead><tbody><tr><td>Install</td><td>apt install</td><td>dnf install</td></tr><tr><td>List files</td><td>dpkg -L</td><td>rpm -ql</td></tr><tr><td>Find owner</td><td>dpkg -S</td><td>rpm -qf</td></tr></tbody></table>',
    ['Checked for available updates on Rocky', 'Compared raw RPM and repository installs', 'Queried the RPM database and DNF history'], {
      'sudo dnf check-update': 'Check for updates without applying them. DNF returns 100 when updates are available and 0 when none are available.',
      'dnf info nginx': info,
      'dnf search nginx': 'Find repository packages with nginx in the package name or summary.',
      'dnf provides /usr/sbin/nginx': 'Find a repository package that provides the requested executable, even before installation.',
      'sudo rpm -ivh /tmp/nginx.rpm': 'Install a local RPM verbosely with a progress bar. Missing dependencies cause an error. RPM does not fetch the dependency packages.',
      'sudo dnf install -y nginx': 'Resolve the required dependencies, install the RPM packages and record the transaction. This Rocky fixture leaves nginx stopped.',
      'dnf list installed': 'List installed packages in the local RPM database through DNF.',
      'sudo dnf upgrade': 'Update installed packages from the configured RPM repositories.',
      'sudo dnf remove nginx': 'Remove nginx. DNF can also clean up unused dependencies.',
      'rpm -ql nginx': 'List files tracked by the installed nginx RPM.',
      'rpm -qf /usr/sbin/nginx': ownership,
      'rpm -qa | grep nginx': 'List installed RPM packages, then filter the output to nginx-related entries.',
      'rpm -qi nginx': info,
      'dnf history': 'Review the commands that completed recorded DNF transactions.',
      'sudo dpkg -i /tmp/nginx.deb': 'Unpack and configure a local Debian archive. Missing dependencies can leave it unpacked but unconfigured.',
      'sudo apt -f install': 'Ask APT to fix broken dependencies from configured sources. Review its proposed actions because it can also remove a broken package.',
    }),
  Recap: guide('key', 'Check the package record for installation and systemctl for the live service. These checks answer separate questions.',
    ['Refreshed the index and inspected nginx', 'Verified the executable and running service', 'Removed the package and checked the database'], {
      'sudo apt update': update,
      'apt show nginx': show,
      'sudo apt install -y nginx': install,
      'nginx -v': 'Confirm the installed binary reports its nginx version.',
      'systemctl status nginx': 'Confirm that the service exists and is running on this Ubuntu fixture.',
      [CLEAN_WEB]: 'Purge nginx, then remove unused automatic dependencies only if purge succeeds. To also purge residual configuration from an orphaned dependency, use autoremove --purge.',
      'dpkg -l nginx': 'An exact lookup exits 1 if the package is absent from the local database.',
    }),
};
