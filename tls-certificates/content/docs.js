/* Official documentation links (Splunk Enterprise 10.4 unless the label says otherwise), referenced by key from each module. */
const DOCS = (() => {
  const tls = 'https://help.splunk.com/en/splunk-enterprise/administer/manage-users-and-security/10.4/secure-splunk-platform-communications-with-transport-layer-security-certificates/';
  const spec = 'https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.4/configuration-file-reference/10.4.0-configuration-file-reference/';
  const d = (label, path) => ({ label, url: tls + path });
  const s = file => ({ label: file + ' spec', url: spec + file });
  return {
    intro: d('Securing the Splunk platform with TLS', 'introduction-to-securing-the-splunk-platform-with-tls'),
    prepare: d('Prepare TLS certificates for Splunk', 'how-to-prepare-tls-certificates-for-use-with-the-splunk-platform'),
    mtls: d('Configure mTLS', 'configure-mutually-authenticated-transport-layer-security-mtls-on-the-splunk-platform'),
    hostname: d('TLS host name validation', 'configure-tls-certificate-host-name-validation-for-secured-connections-between-splunk-software-components'),
    versions: d('TLS protocol versions', 'configure-tls-protocol-version-support-for-secure-connections-between-splunk-platform-instances'),
    web: d('Splunk Web with TLS', 'configure-splunk-web-to-use-tls-certificates'),
    fwd: d('Forwarding and indexing with TLS', 'configure-splunk-indexing-and-forwarding-to-use-tls-certificates'),
    kv94: { label: 'KV store certificates (9.4)', url: 'https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/9.4/administer-the-app-key-value-store/preparing-custom-certificates-for-use-with-kv-store' },
    kv104: { label: 'KV store certificates (10.4)', url: 'https://help.splunk.com/en/data-management/splunk-enterprise-admin-manual/10.4/administer-the-app-key-value-store/preparing-custom-certificates-for-use-with-kv-store' },
    eku: { label: 'Known issue: CAs drop the Client Auth EKU (10.0)', url: 'https://help.splunk.com/en/splunk-enterprise/release-notes-and-updates/release-notes/10.0/known-issues-for-this-release/third-party-certificate-authorities-cease-issuing-certificates-with-serverauth-and-clientauth-eku-extensions' },
    new10: { label: 'Welcome to Splunk Enterprise 10.0', url: 'https://help.splunk.com/en/splunk-enterprise/release-notes-and-updates/release-notes/10.0/whats-new/welcome-to-splunk-enterprise-10.0' },
    blog: { label: 'Splunk blog: mTLS in 10.0', url: 'https://www.splunk.com/en_us/blog/security/trust-at-every-hop-how-mtls-in-splunk-enterprise-10-0-makes-security-simpler' },
    lantern: { label: 'Lantern: industry certificate changes', url: 'https://lantern.splunk.com/Manage_Performance_and_Health/Updating_server_and_client_certificates_to_comply_with_industry-wide_certificate_changes' },
    lantern10: { label: 'Lantern: upgrading from 9.x to 10.0', url: 'https://lantern.splunk.com/Manage_Performance_and_Health/Preparing_to_upgrade_from_9.x_to_Splunk_Enterprise_and_Cloud_Platform_10.0' },
    server: s('server.conf'), inputs: s('inputs.conf'), outputs: s('outputs.conf'), webconf: s('web.conf'), dc: s('deploymentclient.conf'),
    openssl: { label: 'OpenSSL command reference', url: 'https://docs.openssl.org/3.0/man1/' }
  };
})();
