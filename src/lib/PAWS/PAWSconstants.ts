export const headerMarker = /^\$\$PAPER.HEADER\$\$$/gim;

export const headerIndicies = {
  partHeaderIndex: {
    name: "Part Number",
    regex: /Part No|Part #|Part Number/gim,
  },
  nameHeaderIndex: {
    name: "Part Name",
    regex: /Description|Name$/gim,
  },
  processHeaderIndex: {
    name: "Manufacturing Process",
    regex: /Manufacturing Process|Part Manufacturer/gim,
  },
  robotQtyHeaderIndex: {
    name: "QTY per Robot",
    regex: /Quantity per Robot|Robot Qty/gim,
  },
  spareQtyHeaderIndex: {
    name: "Spare QTY",
    regex: /Spares per Robot|Spares Needed/gim,
  },
  PAPERReadyHeaderIndex: {
    name: "PAPER Ready",
    regex: /PAPER Ready|Ready for Paper/gim,
  },
  ingestDateHeaderIndex: {
    name: "PAPER Ingest Date",
    regex: /Date.*Ingested|Added.*PAPER/gim,
  },
  statusHeaderIndex: {
    name: "PAPER Status",
    regex:
      /Manufacturing Status|Fabrication Status|PAPER Status|Latest Status|Last Status/gim,
  },
  ownerHeaderIndex: {
    name: "PAPER Owner",
    regex: /Fabricator|Owner|Worker/gim,
  },
  completeHeaderIndex: {
    name: "PAPER Complete",
    regex: /Finished|Part Complete/gim,
  },
} as const;

export type HeaderIndexTable = {
  [indexName in keyof typeof headerIndicies]: number;
};

export const exportDateTimeFormat: Intl.DateTimeFormatOptions = {
  year: "2-digit",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: undefined,
};
