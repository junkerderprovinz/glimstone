import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { SignInApi, SignInFailure, SignInMe, SignInResult, SignInService } from '../src/signInApi.ts';
import {
  createSignInTileFlow,
  passkeyFacts,
  passwordGoes,
  removalQuestion,
  signInServicePicker,
  signInCodeShape,
  signInDevice,
  signInErrorText,
  signInServiceBadge,
  signInServiceMissing,
  signInServiceStatus,
  signInClientPaste,
  signInServiceLabel,
  signInServiceQuiet,
  tokenFacts,
  signInRoleItems,
  passkeysAllowedAt,
  passkeyNoticeKey,
  signInCardArt,
  signInCardGlyphKey,
  signInCardNotice,
  signInCardWaiting,
  signInPasskeyName,
  signInPasswordActions,
  signInTwoFactorRow,
  signInPasswordAsks,
  signInPasswordElsewhere,
  signInReauthError,
  signInReauthTextEn,
  signInTileCards,
  signInTileTextEn as text,
  signInWaysIn,
  SIGN_IN_TILE_CARDS,
  SIGN_IN_TILE_KEYS,
  type SignInTileCard,
  type SignInTileOptions,
  type SignInTileState,
} from '../src/signInTile.ts';
import { EMPTY_ART } from '../src/emptyArt.ts';
import { signInShortHint } from '../src/signIn.ts';

const ok = <T>(value: T): SignInResult<T> => ({ ok: true, value });
const no = (error: SignInFailure['error'], status = 400, more: Partial<SignInFailure> = {}): SignInFailure => ({ ok: false, status, error, ...more });

const ME: SignInMe = { account: 'a1', name: 'owner', role: 'admin', via: 'password', owner: true, password: true, twoFactor: false, recoveryLeft: 0, fresh: true, askPassword: true };

const SERVICE: SignInService = {
  id: 's1',
  provider: 'pocket-id',
  name: 'Pocket ID',
  issuer: 'https://id.example',
  clientId: 'client',
  secretSet: true,
  scopes: 'openid profile email groups',
  nameClaim: 'preferred_username',
  groupsClaim: 'groups',
  ca: false,
  on: false,
  paused: false,
  tested: false,
  redirect: 'https://app.example/signin/oidc/callback',
  fromConfig: false,
  role: 'admin',
};

// Every call answers as a quiet kit would, and `over` changes the ones a test is about.
function kit(over: Partial<SignInApi> = {}) {
  const calls: string[] = [];
  const done = async () => ok({});
  const base: SignInApi = {
    root: '/',
    reauth: { state: () => ({ asking: false, password: '', busy: false, error: null, refused: 0 }), subscribe: () => () => {}, set() {}, submit: async () => {}, cancel() {} },
    subscribe: () => () => {},
    options: async () => ok({ open: false, owner: true, minPassword: 12, signedIn: true, passkeys: true, services: [] }),
    login: async () => ok({}),
    loginCode: async () => ok({ visitor: ME }),
    offerPasskey: async () => null,
    logout: done,
    resetCode: done,
    reset: async () => ok({ visitor: ME, removed: { tokens: 0, passkeys: 0, twoFactor: false, services: 0 } }),
    serviceAddress: () => '',
    me: async () => ok(ME),
    setPassword: done,
    removePassword: done,
    confirm: done,
    sessions: async () => ok([]),
    endOtherSessions: async () => ok({ ended: 1 }),
    endSession: done,
    startTwoFactor: async () => ok({ secret: 'ABCD', uri: 'otpauth://totp/x' }),
    confirmTwoFactor: async () => ok({ codes: ['aaaaa-bbbbb'] }),
    stopTwoFactor: done,
    newRecoveryCodes: async () => ok({ codes: ['ccccc-ddddd'] }),
    passkeys: async () => ok([]),
    addPasskey: async () => ok({ id: 'p1' }),
    renamePasskey: done,
    removePasskey: done,
    identities: async () => ok([]),
    unlinkIdentity: done,
    linkService: async () => ok({ url: '' }),
    tokens: async () => ok([]),
    makeToken: async (input) => ok({ token: { id: 't1', name: input.name, scopes: input.scopes, created: '' }, value: 'kt_value' }),
    revokeToken: done,
    accounts: async () => ok([]),
    addAccount: async () => no('forbidden'),
    changeAccount: async (id, input) => ok({ account: { id, name: 'guest', role: 'admin', owner: false, via: 'service', created: '', blocked: !!input.blocked, password: false } }),
    removeAccount: done,
    roles: async () => ok({ roles: ['admin'], serviceRole: 'admin' }),
    presets: async () => ok([{ id: 'pocket-id', scopes: 'openid profile email groups', nameClaim: 'preferred_username', groupsClaim: 'groups' }, { id: 'custom', scopes: 'openid profile email', nameClaim: 'preferred_username', groupsClaim: 'groups' }]),
    services: async () => ok([]),
    addService: async (input) => ok({ service: { ...SERVICE, ...input, id: 'new' } as SignInService }),
    changeService: async (id, input) => ok({ service: { ...SERVICE, ...input, id } as SignInService }),
    removeService: done,
    checkService: done,
    testService: async () => ok({ url: 'https://id.example/authorize' }),
    settings: async () => ok({ askPassword: true }),
    changeSettings: async (input) => ok({ askPassword: input.askPassword ?? true }),
    log: async () => ok([]),
  };
  const api = new Proxy({ ...base, ...over }, {
    get(target, key: string) {
      const value = target[key as keyof SignInApi];
      if (typeof value !== 'function' || key === 'subscribe') return value;
      return (...args: unknown[]) => {
        calls.push(key);
        return (value as (...a: unknown[]) => unknown)(...args);
      };
    },
  });
  return { api, calls };
}

function tile(api: SignInApi, more: Partial<SignInTileOptions> = {}) {
  const said: [string, string][] = [];
  const left: string[] = [];
  const flow = createSignInTileFlow(() => ({
    api,
    text,
    lang: 'en',
    cards: SIGN_IN_TILE_CARDS,
    scopes: ['read', 'all'],
    notify: (m, s) => said.push([s, m]),
    returnTo: '/settings',
    onLeave: (url) => left.push(url),
    ...more,
  }));
  return { flow, said, left };
}

test('a tile reads only what its cards show', async () => {
  const { api, calls } = kit();
  const { flow } = tile(api, { cards: ['twoFactor'] });
  await flow.refresh();
  assert.deepEqual(calls.sort(), ['me', 'options']);
});

const WITHOUT_QUESTION = SIGN_IN_TILE_CARDS.filter((c) => c !== 'askPassword' && c !== 'signIn');

test('an open app shows everything but the question, which waits for a password', async () => {
  const { api } = kit({ me: async () => ok({ ...ME, via: 'open', password: false, account: undefined }), settings: async () => no('setPasswordFirst', 409) });
  const { flow } = tile(api);
  await flow.refresh();
  assert.deepEqual(signInTileCards(flow.state(), SIGN_IN_TILE_CARDS), WITHOUT_QUESTION);
  assert.equal(signInPasswordAsks(flow.state(), SIGN_IN_TILE_CARDS), false);
});

test('an admin of a signed-in app sees everything that has something to show', async () => {
  const { api } = kit({ accounts: async () => ok([{ id: 'a1', name: 'owner', role: 'admin', owner: true, via: 'password', created: '', blocked: false, password: true }]) });
  const { flow } = tile(api);
  await flow.refresh();
  assert.deepEqual(signInTileCards(flow.state(), SIGN_IN_TILE_CARDS), WITHOUT_QUESTION);
});

test('the question before changes goes with the password, and stands alone only in a tile without it', async () => {
  const { api } = kit();
  const { flow } = tile(api);
  await flow.refresh();
  const s = flow.state();
  assert.equal(signInPasswordAsks(s, SIGN_IN_TILE_CARDS), true);
  assert.equal(signInPasswordAsks(s, ['password', 'twoFactor']), false);
  assert.deepEqual(signInTileCards(s, ['askPassword', 'twoFactor']), ['askPassword', 'twoFactor']);
  assert.equal(signInPasswordAsks(s, ['askPassword', 'twoFactor']), false);
});

test('the switch for the sign-in shows where the kit has the setting and the app names itself', async () => {
  const { flow: old } = tile(kit().api);
  await old.refresh();
  assert.ok(!signInTileCards(old.state(), SIGN_IN_TILE_CARDS, 'Bravo').includes('signIn'));
  const { flow } = tile(kit({ settings: async () => ok({ askPassword: true, signIn: true }) }).api);
  await flow.refresh();
  assert.ok(signInTileCards(flow.state(), SIGN_IN_TILE_CARDS, 'Bravo').includes('signIn'));
  assert.ok(!signInTileCards(flow.state(), SIGN_IN_TILE_CARDS).includes('signIn'));
});

test('with the sign-in off the password stays beside the switch, without the question', async () => {
  const { api } = kit({ me: async () => ok({ ...ME, via: 'noSignIn', fresh: false }), settings: async () => ok({ askPassword: true, signIn: false }) });
  const { flow } = tile(api);
  await flow.refresh();
  assert.deepEqual(signInTileCards(flow.state(), SIGN_IN_TILE_CARDS, 'Bravo'), ['password', 'signIn']);
  assert.equal(signInPasswordAsks(flow.state(), SIGN_IN_TILE_CARDS), false);
});

test('with the sign-in off an account without a password of its own has none to change', async () => {
  const { api } = kit({ me: async () => ok({ ...ME, via: 'noSignIn', password: false }), settings: async () => ok({ askPassword: true, signIn: false }) });
  const { flow } = tile(api);
  await flow.refresh();
  assert.deepEqual(signInTileCards(flow.state(), SIGN_IN_TILE_CARDS, 'Bravo'), ['signIn']);
});

test('the switch for the sign-in stays on until the kit has turned it off', async () => {
  let on = true;
  let answer!: () => void;
  const asked = new Promise<void>((done) => (answer = done));
  const { api } = kit({
    settings: async () => ok({ askPassword: true, signIn: on }),
    changeSettings: async (input) => {
      await asked;
      on = input.signIn!;
      return ok({ askPassword: true, signIn: on });
    },
  });
  const { flow } = tile(api);
  await flow.refresh();
  const change = flow.setSignIn(false);
  assert.equal(flow.state().settings?.signIn, true);
  answer();
  await change;
  assert.equal(flow.state().settings?.signIn, false);
});

test('a refused change of the sign-in shakes its switch and leaves it on', async () => {
  const { api } = kit({ settings: async () => ok({ askPassword: true, signIn: true }), changeSettings: async () => no('forbidden', 403) });
  const { flow } = tile(api);
  await flow.refresh();
  await flow.setSignIn(false);
  assert.equal(flow.state().settings?.signIn, true);
  assert.equal(flow.state().refusal?.hook, 'sign-in');
});

test('an account from a sign-in service still finds the question in the password card', async () => {
  const { api } = kit({ me: async () => ok({ ...ME, via: 'service', service: 'pocket', password: false }) });
  const { flow } = tile(api);
  await flow.refresh();
  assert.equal(signInPasswordAsks(flow.state(), SIGN_IN_TILE_CARDS), true);
});

test('a short new password is saved, and the toast suggests a longer one', async () => {
  const { api, calls } = kit({ setPassword: async () => ok({ short: true }) });
  const { flow, said } = tile(api);
  await flow.refresh();
  flow.editPassword();
  flow.set('current', 'old password');
  flow.set('next', 'short');
  flow.setConfirmed(true);
  await flow.savePassword();
  assert.equal(flow.state().invalid, null);
  assert.ok(calls.includes('setPassword'));
  assert.equal(said.at(-1)?.[1], 'Password saved. Every other session has ended. A longer one would be harder to guess.');
});

test('the hint under a new password shows only while it is shorter than the minimum', () => {
  const hint = text.password.shortHint;
  assert.equal(signInShortHint(hint, '', 12), undefined);
  assert.equal(signInShortHint(hint, 'short', 12), 'Under 12 characters. That works, though a longer password is harder to guess.');
  assert.equal(signInShortHint(hint, 'twelve chars', 12), undefined);
});

test('a wrong current password stands under its field, and the next key clears it', async () => {
  const { api } = kit({ setPassword: async () => no('wrongPassword', 401) });
  const { flow, said } = tile(api);
  await flow.refresh();
  flow.editPassword();
  flow.set('current', 'nope');
  flow.set('next', 'a long new password');
  flow.setConfirmed(true);
  await flow.savePassword();
  assert.deepEqual(flow.state().invalid, { field: 'current', message: text.password.wrongCurrent });
  assert.deepEqual(said, []);
  flow.set('current', 'nope!');
  assert.equal(flow.state().invalid, null);
});

test('a saved password closes the fields and says so', async () => {
  const { api } = kit();
  const { flow, said } = tile(api);
  await flow.refresh();
  flow.editPassword();
  flow.set('current', 'old password');
  flow.set('next', 'a long new password');
  flow.setConfirmed(true);
  await flow.savePassword();
  assert.equal(flow.state().editing, false);
  assert.deepEqual(said, [['success', text.password.saved]]);
});

test('removing the password names everything that goes with it', async () => {
  const { api } = kit({
    me: async () => ok({ ...ME, twoFactor: true }),
    passkeys: async () => ok([{ id: 'p', name: 'Laptop', created: '', rpID: 'app.example', synced: false, here: true }]),
    tokens: async () => ok([{ id: 't', name: 'a', scopes: [], created: '' }, { id: 'u', name: 'b', scopes: [], created: '' }]),
    services: async () => ok([{ ...SERVICE, on: true }, { ...SERVICE, id: 's2', name: 'authentik', on: true }]),
  });
  const { flow } = tile(api);
  await flow.refresh();
  assert.deepEqual(passwordGoes(text, 'en', flow.state()), ['Two-factor authentication', '1 passkey', 'Sign-in with Pocket ID and authentik', '2 API tokens']);
});

test('the question before sensitive changes saves on the flip and snaps back when refused', async () => {
  const { api } = kit({ changeSettings: async () => no('forbidden', 403) });
  const { flow, said } = tile(api);
  await flow.refresh();
  await flow.setAskPassword(false);
  assert.equal(flow.state().settings?.askPassword, true);
  assert.equal(flow.state().refusal?.hook, 'ask-password');
  assert.deepEqual(said, [['fail', text.failed]]);
});

test('two-factor turns on with the first code, and the recovery codes stay until they are acknowledged', async () => {
  const { api } = kit();
  const { flow, said } = tile(api);
  await flow.refresh();
  await flow.setUpTwoFactor();
  assert.deepEqual(flow.state().window, { kind: 'twoFactorSetup', secret: 'ABCD', uri: 'otpauth://totp/x' });
  flow.set('code', '12345');
  await flow.confirmTwoFactor();
  assert.equal(flow.state().invalid?.message, text.twoFactor.sixDigits);
  flow.set('code', '123456');
  await flow.confirmTwoFactor();
  assert.deepEqual(flow.state().window, { kind: 'recoveryCodes', codes: ['aaaaa-bbbbb'], fresh: true });
  flow.close();
  assert.equal(flow.state().window, null);
  assert.deepEqual(said, [['success', text.twoFactor.turnedOn]]);
});

test('two-factor turns on without a window when the account has its recovery codes already', async () => {
  const { api } = kit({ confirmTwoFactor: async () => ok({ codes: [] }) });
  const { flow, said } = tile(api, { oneSetOfCodes: true });
  await flow.refresh();
  await flow.setUpTwoFactor();
  flow.set('code', '123456');
  await flow.confirmTwoFactor();
  assert.equal(flow.state().window, null);
  assert.deepEqual(said, [['success', text.twoFactor.turnedOn]]);
  assert.equal(flow.state().focus?.hook, 'ask-two-factor-off');
});

test('the first codes of the one set hand the focus to the row\'s only button', async () => {
  const { api } = kit();
  const { flow } = tile(api, { oneSetOfCodes: true });
  await flow.refresh();
  await flow.setUpTwoFactor();
  flow.set('code', '123456');
  await flow.confirmTwoFactor();
  assert.equal(flow.state().window?.kind, 'recoveryCodes');
  flow.codesSaved();
  assert.equal(flow.state().focus?.hook, 'ask-two-factor-off');
});

test('the two-factor row counts its codes and makes new ones unless the encryption card does', () => {
  const { flow } = tile(kit().api);
  const s = { ...flow.state(), me: { ...ME, twoFactor: true, recoveryLeft: 3 } };
  const own = signInTwoFactorRow(text, 'en', s, SIGN_IN_TILE_KEYS, flow, false);
  assert.equal(own.status, 'Recovery codes: 3 left');
  assert.deepEqual(own.actions.map((a) => a.id), ['two-factor-codes', 'ask-two-factor-off']);
  const one = signInTwoFactorRow(text, 'en', s, SIGN_IN_TILE_KEYS, flow, true);
  assert.equal(one.status, undefined);
  assert.deepEqual(one.actions.map((a) => a.id), ['ask-two-factor-off']);
});

test('a wrong first code stands under the code field', async () => {
  const { api } = kit({ confirmTwoFactor: async () => no('wrongCode', 401) });
  const { flow } = tile(api);
  await flow.refresh();
  await flow.setUpTwoFactor();
  flow.set('code', '000000');
  await flow.confirmTwoFactor();
  assert.equal(flow.state().window?.kind, 'twoFactorSetup');
  assert.equal(flow.state().invalid?.message, text.errors.wrongCode);
});

test('a code is six digits or a recovery code', () => {
  assert.equal(signInCodeShape('123 456'), 'totp');
  assert.equal(signInCodeShape('abcde-fghij'), 'recovery');
  assert.equal(signInCodeShape('7k2m9-qw4xr-b6tnh-e3fga'), 'recovery');
  assert.equal(signInCodeShape('12345'), null);
});

test('a passkey the browser does not make leaves the window open with the reason under its form', async () => {
  const { api } = kit({ addPasskey: async () => no('cancelled', 0) });
  const { flow } = tile(api);
  await flow.refresh();
  flow.askAddPasskey('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0');
  assert.equal(flow.state().draft.name, 'Firefox on Windows');
  await flow.addPasskey();
  assert.equal(flow.state().window?.kind, 'addPasskey');
  assert.deepEqual(flow.state().said, { ok: false, message: text.errors.cancelled });
  assert.equal(flow.state().refusal?.hook, 'passkey-add');
});

test('a device that already holds a passkey for the app says so under the form', async () => {
  const { api } = kit({ addPasskey: async () => no('passkeyExists', 0) });
  const { flow } = tile(api);
  await flow.refresh();
  flow.askAddPasskey();
  await flow.addPasskey();
  assert.deepEqual(flow.state().said, { ok: false, message: 'This device already has a passkey for this app.' });
});

test('a passkey saved without a name goes by the app\'s word for one, and renames to it when the field stays empty', async () => {
  const renamed: string[] = [];
  const unnamed = { id: 'p1', name: '', created: '', rpID: 'app.example', synced: false, here: true };
  const { api } = kit({
    passkeys: async () => ok([unnamed]),
    renamePasskey: async (_, name) => {
      renamed.push(name);
      return ok({});
    },
  });
  const { flow, said } = tile(api);
  await flow.refresh();
  assert.equal(signInPasskeyName(text, unnamed), 'Passkey');
  flow.askRenamePasskey('p1');
  await flow.renamePasskey();
  assert.equal(flow.state().invalid, null);
  assert.deepEqual(renamed, ['Passkey']);
  assert.deepEqual(said, [['success', text.passkeys.renamed]]);
  await flow.remove('passkey', 'p1');
  assert.deepEqual(said.at(-1), ['success', text.passkeys.removed]);
});

test('Remove password is the owner\'s alone, and stays for everyone where the kit names no owner', async () => {
  const ids = async (me: Partial<SignInMe>) => {
    const { api } = kit({ me: async () => ok({ ...ME, ...me } as SignInMe) });
    const { flow } = tile(api);
    await flow.refresh();
    return signInPasswordActions(text, flow.state(), SIGN_IN_TILE_KEYS, flow).map((a) => a.id);
  };
  assert.deepEqual(await ids({ owner: true }), ['ask-remove-password', 'edit-password']);
  assert.deepEqual(await ids({ owner: false }), ['edit-password']);
  assert.deepEqual(await ids({ owner: undefined }), ['ask-remove-password', 'edit-password']);
});

test('a cancelled password question leaves the change refused without a word', async () => {
  const { api } = kit({
    makeToken: async () => no('reauthCancelled', 403),
    changeService: async () => no('reauthCancelled', 403),
    services: async () => ok([{ ...SERVICE, tested: true }]),
  });
  const { flow, said } = tile(api);
  await flow.refresh();
  flow.askToken();
  flow.set('name', 'Backup');
  await flow.makeToken();
  assert.equal(flow.state().window?.kind, 'newToken');
  assert.equal(flow.state().refusal?.hook, 'token-make');
  await flow.setServiceOn('s1', true);
  assert.equal(flow.state().services?.[0]?.on, false);
  assert.deepEqual(said, []);
});

test('too many tries at the password question say to wait', () => {
  assert.equal(signInReauthError(signInReauthTextEn, 'throttled'), 'Too many tries. Wait a minute, then try again.');
});

test('a passkey row shows when it was added, and the rest goes into its bubble', () => {
  const when = () => 'today';
  assert.deepEqual(passkeyFacts(text, { id: 'p', name: 'x', created: 'c', rpID: 'old.example', synced: true, here: false }, when), {
    added: 'Added today',
    more: 'Never used · works only on old.example · synced across your devices',
  });
});

test('a new token is shown once, with the scope and the life picked', async () => {
  let sent: unknown;
  const { api } = kit({
    makeToken: async (input) => {
      sent = input;
      return ok({ token: { id: 't', name: input.name, scopes: input.scopes, created: '' }, value: 'kt_once' });
    },
  });
  const { flow } = tile(api);
  await flow.refresh();
  flow.askToken();
  await flow.makeToken();
  assert.equal(flow.state().invalid?.message, text.tokens.nameMissing);
  flow.set('name', 'Backup script');
  flow.set('scope', 'all');
  flow.set('life', 'never');
  await flow.makeToken();
  assert.deepEqual(sent, { name: 'Backup script', scopes: ['all'], never: true });
  assert.deepEqual(flow.state().window, { kind: 'tokenShown', name: 'Backup script', value: 'kt_once' });
});

test('the service form fills in what the kit knows for the picked service', async () => {
  const { api } = kit();
  const { flow } = tile(api);
  await flow.refresh();
  flow.chooseService('pocket-id');
  assert.equal(flow.state().draft.scopes, 'openid profile email groups');
  flow.chooseService('custom');
  assert.equal(flow.state().draft.scopes, 'openid profile email');
});

test('the test sign-in waits for the address, the client and the secret, and a name is up to the person', () => {
  const d = { ...createSignInTileFlow(() => ({}) as SignInTileOptions).state().draft };
  assert.equal(signInServiceMissing({ ...d, issuer: 'id.example' }, false), 'issuer');
  assert.equal(signInServiceMissing({ ...d, issuer: 'https://id.example' }, false), 'clientId');
  assert.equal(signInServiceMissing({ ...d, issuer: 'https://id.example', clientId: 'c' }, false), 'secret');
  assert.equal(signInServiceMissing({ ...d, issuer: 'https://id.example', clientId: 'c' }, true), null);
});

test('a test sign-in stores the service once, checks the address and leaves for the service', async () => {
  const { api, calls } = kit();
  const { flow, left } = tile(api);
  await flow.refresh();
  flow.chooseService('pocket-id');
  flow.set('issuer', 'https://id.example');
  flow.set('clientId', 'client');
  flow.set('secret', 'secret');
  await flow.testDraft();
  await flow.testDraft();
  assert.deepEqual(left, ['https://id.example/authorize', 'https://id.example/authorize']);
  assert.deepEqual(calls.filter((c) => /Service$/.test(c)), ['addService', 'checkService', 'testService', 'changeService', 'checkService', 'testService']);
});

test('the test sign-in carries the role the form shows, and a service changed meanwhile is reloaded without a shake', async () => {
  const roles: (string | undefined)[] = [];
  const { api } = kit({
    roles: async () => ok({ roles: ['admin', 'user'], serviceRole: 'user' }),
    services: async () => ok([{ ...SERVICE, id: 'new', role: 'admin' } as SignInService]),
    testService: async (_id, _back, role) => {
      roles.push(role);
      return no('serviceChanged', 409);
    },
  });
  const { flow, said, left } = tile(api);
  await flow.refresh();
  flow.chooseService('pocket-id');
  flow.set('issuer', 'https://id.example');
  flow.set('clientId', 'client');
  flow.set('secret', 'secret');
  await flow.testDraft();
  assert.deepEqual(roles, ['user']);
  assert.deepEqual(left, []);
  assert.equal(flow.state().draft.role, 'admin');
  assert.equal(flow.state().refusal, null);
  assert.deepEqual(said.at(-1), ['warn', 'This sign-in service changed a moment ago. It’s reloaded, so look it over and test again.']);
});

test('coming back from a test the service outran says so', async () => {
  const { api } = kit();
  const { flow, said } = tile(api);
  await flow.refresh();
  flow.arrive('serviceChanged');
  assert.deepEqual(said.at(-1), ['warn', 'The sign-in service changed while you were away, so the test didn’t count. Look it over and test again.']);
});

test('a service the app cannot reach says so under the form and on the test button', async () => {
  const { api } = kit({ checkService: async () => no('serviceUnreachable', 502) });
  const { flow, left } = tile(api);
  await flow.refresh();
  flow.chooseService('pocket-id');
  flow.set('issuer', 'https://id.example');
  flow.set('clientId', 'client');
  flow.set('secret', 'secret');
  await flow.testDraft();
  const message = 'The app can’t reach https://id.example. Is the address right, and can the app get there?';
  assert.deepEqual(flow.state().said, { ok: false, message });
  assert.deepEqual(flow.state().formTest, { tone: 'danger', title: message });
  assert.deepEqual(left, []);
});

test('a service turns on only after its test sign-in', async () => {
  const { api } = kit({ services: async () => ok([SERVICE]), changeService: async () => no('serviceUntested', 409) });
  const { flow, said } = tile(api);
  await flow.refresh();
  await flow.setServiceOn('s1', true);
  assert.equal(flow.state().services?.[0]?.on, false);
  assert.deepEqual(said, [['warn', text.services.mustTest]]);
  assert.equal(flow.state().refusal?.hook, 'service-on-s1');
});

test('a service from the configuration file says so, and turns on again after a reset', async () => {
  let sent: unknown;
  const pinned = { ...SERVICE, fromConfig: true, paused: true, tested: true };
  const { api } = kit({
    services: async () => ok([pinned]),
    changeService: async (id, input) => {
      sent = input;
      return ok({ service: { ...pinned, ...input, id, paused: false } as SignInService });
    },
  });
  const { flow, said } = tile(api);
  await flow.refresh();
  assert.equal(signInServiceStatus(text, pinned, () => ''), 'https://id.example · from the configuration file');
  await flow.confirmService('s1');
  assert.deepEqual(sent, { on: true });
  assert.deepEqual(said, [['success', 'Pocket ID is on the sign-in page.']]);
});

test('passkeys work on a name over https or on localhost, never on an IP address or plain http', () => {
  assert.equal(passkeysAllowedAt({ protocol: 'https:', hostname: 'files.example' }), true);
  assert.equal(passkeysAllowedAt({ protocol: 'http:', hostname: 'localhost' }), true);
  assert.equal(passkeysAllowedAt({ protocol: 'https:', hostname: '192.168.20.41' }), false);
  assert.equal(passkeysAllowedAt({ protocol: 'https:', hostname: '[fd00::1]' }), false);
  assert.equal(passkeysAllowedAt({ protocol: 'http:', hostname: 'files.example' }), false);
});

test('the notice that an address refuses passkeys is dismissed for that address alone', () => {
  assert.equal(passkeyNoticeKey({ host: '192.168.20.41:8080' }), 'passkeys-unavailable-192.168.20.41:8080');
  assert.notEqual(passkeyNoticeKey({ host: '192.168.20.41:8080' }), passkeyNoticeKey({ host: '192.168.20.42:8080' }));
  assert.notEqual(passkeyNoticeKey({ host: '192.168.20.41:8080' }), passkeyNoticeKey({ host: '192.168.20.41:9090' }));
});

test('an account from a sign-in service is told where its password lives, and two-factor and passkeys point there', async () => {
  const { api } = kit({
    me: async () => ok({ ...ME, via: 'service', service: 's1', password: false, owner: false }),
    services: async () => ok([{ ...SERVICE, on: true, tested: true }]),
  });
  const { flow } = tile(api);
  await flow.refresh();
  const s = flow.state();
  assert.equal(signInPasswordElsewhere(text, s), 'You sign in through Pocket ID, so this account has no password here.');
  assert.deepEqual(signInCardNotice(text, s, 'twoFactor'), { title: text.notLocal.title });
  assert.deepEqual(signInCardNotice(text, s, 'passkeys')?.title, text.notLocal.title);
  assert.equal(signInCardNotice(text, s, 'tokens'), null);
  assert.equal(signInCardNotice(text, s, 'services'), null);
});

test('an open app keeps every card and says which ones are ready once there is a password', async () => {
  const { api } = kit({ me: async () => ok({ ...ME, via: 'open', password: false, account: undefined }) });
  const { flow } = tile(api);
  await flow.refresh();
  for (const card of ['askPassword', 'twoFactor', 'passkeys', 'sessions', 'accounts'] as const) assert.deepEqual(signInCardNotice(text, flow.state(), card), text.needsPassword);
  for (const card of ['tokens', 'services'] as const) assert.equal(signInCardNotice(text, flow.state(), card), null);
  assert.match(signInServiceQuiet(text, flow.state(), 'Pocket ID'), /makes your account at Pocket ID the owner here/);
  const when = (iso: string) => iso;
  assert.equal(tokenFacts(text, { id: 't', name: 'n', scopes: [], created: 'c', endsWhenClosed: true }, when).at(-1), 'ends when the app closes');
  assert.equal(signInPasswordElsewhere(text, flow.state()), null);
});

test('an open app keeps the button of two-factor, passkeys and sessions, greyed, until there is a password', async () => {
  const { api } = kit({ me: async () => ok({ ...ME, via: 'open', password: false, account: undefined }) });
  const { flow } = tile(api);
  await flow.refresh();
  assert.deepEqual(signInCardWaiting(text, flow.state(), 'twoFactor'), { label: text.twoFactor.setUp, key: 'setUp' });
  assert.deepEqual(signInCardWaiting(text, flow.state(), 'passkeys'), { label: text.passkeys.add, key: 'passkey' });
  assert.deepEqual(signInCardWaiting(text, flow.state(), 'sessions'), { label: text.sessions.endOthers, key: 'endOthers' });
  for (const card of ['askPassword', 'accounts', 'tokens', 'services'] as const) assert.equal(signInCardWaiting(text, flow.state(), card), null);
  const { api: signed } = kit({ me: async () => ok({ ...ME, password: false }) });
  const other = tile(signed);
  await other.flow.refresh();
  assert.equal(signInCardWaiting(text, other.flow.state(), 'twoFactor'), null);
});

// The sign-in card as the tile draws it for an account, out of the cards it is handed.
async function waysIn(over: Partial<SignInApi> = {}, cards: readonly SignInTileCard[] = SIGN_IN_TILE_CARDS) {
  const { flow } = tile(kit(over).api, { cards });
  await flow.refresh();
  const view = () => signInWaysIn({ text, s: flow.state(), cards, keys: SIGN_IN_TILE_KEYS, flow }, signInTileCards(flow.state(), cards, 'Bravo'));
  const foot = () => view().foot.map((b) => [b.id, b.label, b.disabled ? b.title : 'ready']);
  return { flow, view, foot };
}
const OPEN: Partial<SignInApi> = { me: async () => ok({ ...ME, via: 'open', password: false, account: undefined }), settings: async () => no('setPasswordFirst', 409) };
const PASSKEY = { id: 'p1', name: 'Phone', created: '', rpID: 'app.example', synced: false, here: true };

test('a sign-in card with nothing set up shows its picture over a button for each way in', async () => {
  const { view, foot } = await waysIn(OPEN);
  assert.deepEqual(view().rows, []);
  assert.deepEqual(view().empty, { art: 'signin-password', title: 'No password yet' });
  assert.equal(view().hint, text.password.openHint);
  assert.equal(view().asks, false);
  assert.deepEqual(foot(), [
    ['edit-password', 'Set a password', 'ready'],
    ['two-factor-set-up', 'Set up two-factor', text.needsPassword.title],
    ['passkey-ask-add', 'Add a passkey', text.needsPassword.title],
  ]);
});

test('a way in moves from the foot to its row once it is set up, and another passkey can always be added', async () => {
  const password = await waysIn();
  assert.deepEqual(password.view().rows, ['password']);
  assert.equal(password.view().empty, null);
  assert.equal(password.view().hint, undefined);
  assert.equal(password.view().asks, true);
  assert.deepEqual(password.foot().map(([id]) => id), ['two-factor-set-up', 'passkey-ask-add']);
  const both = await waysIn({ me: async () => ok({ ...ME, twoFactor: true }) });
  assert.deepEqual(both.view().rows, ['password', 'twoFactor']);
  assert.deepEqual(both.foot().map(([id]) => id), ['passkey-ask-add']);
  const all = await waysIn({ me: async () => ok({ ...ME, twoFactor: true }), passkeys: async () => ok([PASSKEY]) });
  assert.deepEqual(all.view().rows, ['password', 'twoFactor', 'passkeys']);
  assert.deepEqual(all.foot(), [['passkey-ask-add', 'Add a passkey', 'ready']]);
});

test('Add a passkey wears the passkey glyph, not the plain add', async () => {
  const { view } = await waysIn(OPEN);
  const add = view().foot.find((b) => b.id === 'passkey-ask-add')!;
  assert.equal(add.labelKey, SIGN_IN_TILE_KEYS.passkey);
});

const REFUSED: Partial<SignInApi> = { options: async () => ok({ open: false, owner: true, minPassword: 12, signedIn: true, passkeys: false, services: [] }) };

test('an address that refuses passkeys leaves Add a passkey out and says why in the (i) at the title', async () => {
  const { view, foot } = await waysIn({ ...REFUSED, passkeys: async () => ok([{ ...PASSKEY, here: false }]) });
  assert.deepEqual(foot().map(([id]) => id), ['two-factor-set-up']);
  assert.equal(view().hint, text.passkeys.unavailable);
  assert.deepEqual(view().rows, ['password', 'passkeys']);
});

test('an open app on an address that refuses passkeys says both in the (i) at the title', async () => {
  const { view, foot } = await waysIn({ ...OPEN, ...REFUSED });
  assert.deepEqual(foot().map(([id]) => id), ['edit-password', 'two-factor-set-up']);
  assert.equal(view().hint, `${text.password.openHint} ${text.passkeys.unavailable}`);
});

test('an account from a sign-in service hears about the service, not about the address', async () => {
  const { view, foot } = await waysIn({ ...REFUSED, me: async () => ok({ ...ME, via: 'service' as const, service: 's1', password: false, owner: false }) });
  assert.deepEqual(foot().at(-1), ['passkey-ask-add', 'Add a passkey', text.notLocal.title]);
  assert.equal(view().hint, undefined);
});

test('the last passkey gone on an address that refuses passkeys hands the focus to the password', async () => {
  const { flow } = await waysIn({ ...REFUSED, passkeys: async () => ok([PASSKEY]) });
  await flow.remove('passkey', 'p1');
  assert.equal(flow.state().focus?.hook, 'edit-password');
});

test('the open password fields take the place of the empty state and the foot', async () => {
  const { flow, view } = await waysIn(OPEN);
  flow.editPassword();
  assert.equal(view().empty, null);
  assert.deepEqual(view().foot, []);
  assert.equal(view().form, true);
  flow.cancelPassword();
  assert.equal(view().foot.length, 3);
  assert.notEqual(view().empty, null);
});

test('an account from a sign-in service finds its line over the greyed buttons, and none for a password', async () => {
  const me = async () => ok({ ...ME, via: 'service' as const, service: 's1', password: false, owner: false });
  const services = async () => ok([{ ...SERVICE, on: true, tested: true }]);
  const line = 'You sign in through Pocket ID, so this account has no password here.';
  const { view, foot } = await waysIn({ me, services });
  assert.equal(view().empty?.title, line);
  assert.equal(view().line, null);
  assert.deepEqual(foot(), [
    ['two-factor-set-up', 'Set up two-factor', text.notLocal.title],
    ['passkey-ask-add', 'Add a passkey', text.notLocal.title],
  ]);
  const kept = await waysIn({ me, services, passkeys: async () => ok([PASSKEY]) });
  assert.equal(kept.view().line, line);
  assert.equal(kept.view().empty, null);
  assert.deepEqual(kept.view().rows, ['passkeys']);
});

test('a tile without the password takes the title and the picture of the first way in it draws', async () => {
  const cards = ['twoFactor', 'passkeys'] as const;
  assert.deepEqual((await waysIn({}, cards)).view().empty, { art: 'signin-two-factor', title: 'Not set up yet' });
  assert.deepEqual((await waysIn({}, ['passkeys'])).view().empty, { art: 'signin-passkeys', title: 'No passkeys yet' });
  assert.deepEqual((await waysIn(OPEN, cards)).view().empty, { art: 'signin-two-factor-waiting', title: text.needsPassword.title });
});

test('a tile with only the question shows its switch once there is a password, and waits for one until then', async () => {
  const signed = (await waysIn({}, ['askPassword'])).view();
  assert.equal(signed.asks, true);
  assert.equal(signed.empty, null);
  const open = (await waysIn(OPEN, ['askPassword'])).view();
  assert.equal(open.asks, false);
  assert.deepEqual(open.empty, { art: 'signin-password-waiting', title: text.needsPassword.title });
});

test('with the sign-in off the card holds the password and the switch, with no foot', async () => {
  const settings = async () => ok({ askPassword: true, signIn: false });
  const off = (await waysIn({ me: async () => ok({ ...ME, via: 'noSignIn' }), settings })).view();
  assert.deepEqual([off.rows, off.foot, off.empty, off.asks], [['password'], [], null, false]);
  const bare = (await waysIn({ me: async () => ok({ ...ME, via: 'noSignIn', password: false }), settings })).view();
  assert.deepEqual([bare.rows, bare.foot, bare.empty], [[], [], null]);
});

test('a first password closes its fields in the same step that brings its row', async () => {
  let password = false;
  const { flow } = tile(kit({ me: async () => ok(password ? ME : { ...ME, via: 'open', password }), setPassword: async () => ((password = true), ok({})) }).api);
  await flow.refresh();
  flow.editPassword();
  flow.set('next', 'a long password');
  flow.setConfirmed(true);
  const seen = new Set<string>();
  flow.subscribe(() => seen.add(`${flow.state().editing} ${flow.state().me?.password}`));
  await flow.savePassword();
  assert.deepEqual([...seen], ['true false', 'false true']);
});

test('what replaces a control that left takes the focus', async () => {
  let me: SignInMe = ME;
  const { flow } = tile(kit({ me: async () => ok(me), passkeys: async () => ok([PASSKEY]) }).api);
  await flow.refresh();
  const next = () => flow.state().focus?.hook;
  flow.editPassword();
  assert.equal(next(), 'current-password');
  flow.cancelPassword();
  assert.equal(next(), 'edit-password');
  await flow.setUpTwoFactor();
  flow.set('code', '123456');
  me = { ...ME, twoFactor: true };
  await flow.confirmTwoFactor();
  flow.codesSaved();
  assert.equal(next(), 'two-factor-codes');
  flow.askTwoFactorOff();
  flow.set('code', '123456');
  me = ME;
  await flow.turnTwoFactorOff();
  assert.equal(next(), 'two-factor-set-up');
  await flow.remove('passkey', 'p1');
  assert.equal(next(), 'passkey-ask-add');
  flow.askRemovePassword();
  flow.set('current', 'letmein');
  me = { ...ME, via: 'open', password: false };
  await flow.removePassword();
  assert.equal(next(), 'edit-password');
  flow.editPassword();
  assert.equal(next(), 'new-password');
});

test('a new service hands its newcomers the app\'s ordinary role, and the role goes with the save', async () => {
  const sent: unknown[] = [];
  const { api } = kit({
    roles: async () => ok({ roles: ['admin', 'user'], serviceRole: 'user' }),
    services: async () => ok([{ ...SERVICE, role: 'admin' }]),
    addService: async (input) => {
      sent.push(input);
      return ok({ service: { ...SERVICE, ...input, id: 'new' } as SignInService });
    },
    changeService: async (id, input) => {
      sent.push(input);
      return ok({ service: { ...SERVICE, ...input, id } as SignInService });
    },
  });
  const words = { ...text, roles: { admin: 'Admin', user: 'Member' } };
  const { flow } = tile(api, { text: words });
  await flow.refresh();
  assert.deepEqual(signInRoleItems(words, flow.state().roles), [{ id: 'admin', label: 'Admin' }, { id: 'user', label: 'Member' }]);

  flow.chooseService('pocket-id');
  assert.equal(flow.state().draft.role, 'user');
  assert.equal(signInServiceQuiet(words, flow.state(), 'Pocket ID'), 'Pocket ID decides who may sign in, for example through its groups. Whoever Pocket ID lets in for the first time gets the role Member here.');
  flow.set('issuer', 'https://id.example');
  flow.set('clientId', 'client');
  flow.set('secret', 'secret');
  await flow.testDraft();
  assert.equal((sent[0] as { role?: string }).role, 'user');

  flow.editService('s1');
  assert.equal(flow.state().draft.role, 'admin');
  flow.set('role', 'user');
  await flow.saveService();
  assert.equal((sent[1] as { role?: string }).role, 'user');
});

test('an app with one role offers no choice and sends none', async () => {
  let sent: { role?: string } = {};
  const { api } = kit({
    addService: async (input) => {
      sent = input;
      return ok({ service: { ...SERVICE, ...input, id: 'new' } as SignInService });
    },
  });
  const { flow } = tile(api);
  await flow.refresh();
  assert.equal(signInRoleItems(text, flow.state().roles), null);
  flow.chooseService('pocket-id');
  flow.set('issuer', 'https://id.example');
  flow.set('clientId', 'client');
  flow.set('secret', 'secret');
  await flow.testDraft();
  assert.equal('role' in sent, false);
});

test('a service is named by its own name, else by its kind in the catalog, else by the app\'s word, never the protocol', () => {
  const catalog = { groups: ['selfHosted'], entries: [{ id: 'pocket-id', name: 'Pocket ID', group: 'selfHosted', mark: { svg: '<svg/>' } }] };
  assert.deepEqual(signInServiceLabel({ name: 'Family login', provider: 'pocket-id' }, catalog, text), { name: 'Family login', mark: { svg: '<svg/>' } });
  assert.deepEqual(signInServiceLabel({ name: ' ', provider: 'pocket-id' }, catalog, text), { name: 'Pocket ID', mark: { svg: '<svg/>' } });
  assert.deepEqual(signInServiceLabel({ name: '', provider: 'custom' }, catalog, text), { name: 'Sign-in service', mark: null });
});

test('a service without a name of its own is named after its kind in what the tile says', async () => {
  const catalog = { groups: ['selfHosted'], entries: [{ id: 'pocket-id', name: 'Pocket ID', group: 'selfHosted' }] };
  const unnamed = { ...SERVICE, name: '', tested: true };
  const { api } = kit({
    services: async () => ok([unnamed]),
    changeService: async (id, input) => ok({ service: { ...unnamed, ...input, id } as SignInService }),
  });
  const { flow, said } = tile(api, { providers: catalog });
  await flow.refresh();
  assert.deepEqual(flow.state().serviceLabels, [{ id: 's1', name: 'Pocket ID' }]);
  await flow.setServiceOn('s1', true);
  assert.deepEqual(said, [['success', 'Pocket ID is on the sign-in page.']]);
});

test('a client ID and secret pasted together land in both fields', async () => {
  assert.deepEqual(signInClientPaste('glimstone\nsecret-123\n'), { clientId: 'glimstone', secret: 'secret-123' });
  assert.deepEqual(signInClientPaste('glimstone:secret-123'), { clientId: 'glimstone', secret: 'secret-123' });
  assert.deepEqual(signInClientPaste('{"client_id": "glimstone", "client_secret": "secret-123"}'), { clientId: 'glimstone', secret: 'secret-123' });
  assert.deepEqual(signInClientPaste('{"web": {"clientId": "glimstone", "clientSecret": "secret-123"}}'), { clientId: 'glimstone', secret: 'secret-123' });
  assert.equal(signInClientPaste('glimstone'), null);
  assert.equal(signInClientPaste('https://id.example'), null);
  assert.equal(signInClientPaste('{"client_id": "glimstone"}'), null);

  const { api } = kit();
  const { flow } = tile(api);
  await flow.refresh();
  flow.chooseService('pocket-id');
  assert.equal(flow.pasteClient('just-an-id'), false);
  assert.equal(flow.pasteClient('glimstone\nsecret-123'), true);
  assert.deepEqual([flow.state().draft.clientId, flow.state().draft.secret], ['glimstone', 'secret-123']);
});

test('a service badge says what its switch does not', () => {
  assert.equal(signInServiceBadge(text, SERVICE)?.label, 'Not tested yet');
  assert.equal(signInServiceBadge(text, { ...SERVICE, tested: true }), null);
  assert.equal(signInServiceBadge(text, { ...SERVICE, tested: true, on: true }), null);
  assert.equal(signInServiceBadge(text, { ...SERVICE, tested: true, paused: true })?.label, 'Paused');
});

test('a service from the configuration file has no switch, so its badge says whether it is on', () => {
  assert.equal(signInServiceBadge(text, { ...SERVICE, fromConfig: true, tested: true, on: true })?.label, 'On');
  assert.equal(signInServiceBadge(text, { ...SERVICE, fromConfig: true, tested: true })?.label, 'Off');
});

test('a removal goes by its id and says so by name', async () => {
  const { api, calls } = kit({ tokens: async () => ok([{ id: 't1', name: 'Backup', scopes: ['read'], created: '' }]) });
  const { flow, said } = tile(api);
  await flow.refresh();
  assert.deepEqual(removalQuestion(text, 'token', 'Backup'), { message: 'Programs that use “Backup” won’t get in anymore.', confirm: 'Revoke' });
  await flow.remove('token', 't1');
  assert.ok(calls.includes('revokeToken'));
  assert.deepEqual(said, [['success', text.tokens.revoked]]);
});

test('the picker marks a service that is set up in its tooltip and puts the other service last', () => {
  const catalog = { groups: ['selfHosted'], entries: [{ id: 'pocket-id', name: 'Pocket ID', group: 'selfHosted' }, { id: 'authelia', name: 'Authelia', group: 'selfHosted' }] };
  const { items } = signInServicePicker(catalog, text, 'en', [SERVICE], (e) => e?.id ?? 'glyph');
  assert.deepEqual(items.map((i) => [i.id, i.tip]), [['authelia', undefined], ['pocket-id', 'set up'], ['custom', undefined]]);
  assert.deepEqual(items[2]!.terms, ['OpenID Connect']);
  assert.equal(items[2]!.last, true);
});

test('coming back from a test sign-in that worked closes the form and says so', async () => {
  const { api } = kit();
  const { flow, said } = tile(api);
  await flow.refresh();
  flow.chooseService('pocket-id');
  flow.arrive('testOk');
  assert.equal(flow.state().window, null);
  assert.deepEqual(said, [['success', text.arrived.testOk]]);
});

test('a read asked for while one runs still sees the change', async () => {
  let n = 0;
  const { api } = kit({ tokens: async () => ok(Array.from({ length: ++n }, (_, i) => ({ id: `t${i}`, name: 't', scopes: [], created: '' }))) });
  const { flow } = tile(api);
  const first = flow.refresh();
  const second = flow.refresh();
  await Promise.all([first, second]);
  assert.equal(flow.state().tokens.length, 2);
});

test('an agent string becomes the browser and its system', () => {
  const on = text.sessions;
  assert.deepEqual(signInDevice('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36', on), { name: 'Chrome on Android', phone: true });
  assert.deepEqual(signInDevice('', on), { name: 'Browser', phone: false });
});

test('a code the app has no words for says the fallback, and the numbers are filled in', () => {
  assert.equal(signInErrorText(text, { error: 'internal' }), text.failed);
  assert.equal(signInErrorText(text, { error: 'passwordShort', min: 14 }), 'The new password needs at least 14 characters.');
});

test('every card that waits for a password wears the glyph its list wears', () => {
  const cards = ['askPassword', 'twoFactor', 'passkeys', 'tokens', 'services', 'sessions', 'accounts'] as const;
  assert.deepEqual(
    cards.map((c) => signInCardGlyphKey(c)),
    ['setPassword', 'setUp', 'passkey', 'token', 'service', 'laptop', 'account'],
  );
});

test('an empty card shows the house picture of its list, and a padlock while the app waits for a password', () => {
  const as = (me: object) => ({ me }) as SignInTileState;
  const ready = as({ via: 'password', password: true });
  const open = as({ via: 'open' });
  const service = as({ via: 'service', password: false });
  assert.equal(signInCardArt('password', ready), 'signin-password');
  assert.equal(signInCardArt('askPassword', open), 'signin-password-waiting');
  assert.deepEqual(
    (['twoFactor', 'passkeys', 'sessions', 'tokens', 'services', 'accounts'] as const).map((c) => signInCardArt(c, open)),
    ['signin-two-factor-waiting', 'signin-passkeys-waiting', 'signin-sessions-waiting', 'signin-tokens', 'signin-services', 'signin-accounts-waiting'],
  );
  assert.equal(signInCardArt('twoFactor', service), 'signin-two-factor-elsewhere');
  assert.equal(signInCardArt('passkeys', service), 'signin-passkeys-elsewhere');
  assert.equal(signInCardArt('tokens', ready), 'signin-tokens');
  for (const card of SIGN_IN_TILE_CARDS) if (card !== 'signIn') for (const s of [ready, open, service]) assert.ok(EMPTY_ART[signInCardArt(card, s)], `${card} ${s.me?.via}`);
});
