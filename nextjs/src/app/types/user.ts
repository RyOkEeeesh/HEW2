export type ChangeNMI = {
  NMI: boolean;
  pref: null;
  paym: null;
};

export type ChangePref = {
  NMI: null;
  pref: boolean;
  paym: null;
};

export type ChangePaym = {
  NMI: null;
  pref: null;
  paym: boolean;
};

export type ProfileChange = ChangeNMI | ChangePref | ChangePaym;

export interface UserProfile {
  avatar: string;
  name: string;
  bio: string;
}
