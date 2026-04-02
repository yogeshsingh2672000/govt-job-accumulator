export const defaultSources = [
  {
    code: "ssc_notices",
    name: "SSC Notices",
    websiteUrl: "https://ssc.nic.in/",
    listingUrl: "https://doc.ssc.nic.in/SecAudit/Portal/Notices",
    strategy: "generic-table",
    config: {
      organization: "Staff Selection Commission",
      location: "India",
      baseUrl: "https://doc.ssc.nic.in",
      rowSelector: "table tbody tr",
      fields: {
        postedAt: { selector: "td:nth-child(1)" },
        title: { selector: "td:nth-child(2)" },
        notificationUrl: { selector: "td:nth-child(3) a", attr: "href" },
        applyUrl: { selector: "td:nth-child(4) a", attr: "href", optional: true }
      },
      sourceItemUrlFrom: "notificationUrl",
      parsePdfText: true
    }
  }
];
