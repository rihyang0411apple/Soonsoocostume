export const EMPTY_DRAWER_SECTIONS = {
  rehearsalDocs: [],
  scheduleNote: '',
  delivery: {
    method: '',
    destination: '',
    shipDate: '',
    arriveDate: '',
    note: ''
  },
  billing: {
    estimateDone: false,
    statementItems: [],
    dueDate: '',
    note: '',
    paid: false
  },
  guests: {
    rental: {
      groomCount: 0,
      groomNames: [],
      brideCount: 0,
      brideNames: []
    },
    hairMakeup: {
      groomCount: 0,
      brideCount: 0,
      note: ''
    }
  },
  arrangements: {
    staff: '',
    mainHairMakeup: '',
    familyHairMakeup: '',
    other: ''
  },
  infoSharing: {
    toCouple: { done: false, date: '', note: '' },
    toGuests: { done: false, date: '', note: '' },
    toHairMakeup: { done: false, date: '', note: '' },
    venueLogs: []
  }
};

export const makeUid = (prefix = 'id') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
