import { computed, Injectable, signal } from '@angular/core';
import {
  activePair,
  allowedTransition,
  canPair,
  Connection,
  Dog,
  Owner,
  publicationIssue,
  reconcile,
  State,
  Status,
  visible,
} from './models';
import { demo } from './fixtures';

const key = 'pupsible-demo-v1';
function load(): State {
  try {
    const data = sessionStorage.getItem(key);
    if (data) return JSON.parse(data);
  } catch {
    /* A restricted browser can still render the preview. */
  }
  return demo();
}

@Injectable({ providedIn: 'root' })
export class Store {
  private data = signal(load());
  state = this.data.asReadonly();
  user = computed(() => this.state().owners.find((o) => o.id === this.state().session));
  mine = computed(() => this.state().dogs.filter((d) => d.owner === this.user()?.id));
  publicDogs = computed(() =>
    this.state()
      .dogs.filter((d) => visible(this.state(), d, this.user()) && d.owner !== this.user()?.id)
      .sort((a, b) => b.updated - a.updated || a.id.localeCompare(b.id)),
  );
  activity = computed(() => this.state().activity.filter((a) => a.user === this.user()?.id));
  threads = computed(() =>
    this.state().connections.filter((c) =>
      this.mine().some((d) => d.id === c.source || d.id === c.target),
    ),
  );
  error = signal('');
  owner(id: string) {
    return this.state().owners.find((o) => o.id === id)!;
  }
  dog(id: string) {
    return this.state().dogs.find((d) => d.id === id)!;
  }
  sender(c: Connection) {
    return this.dog(c.source).owner === this.user()?.id;
  }
  other(c: Connection) {
    return this.dog(this.sender(c) ? c.target : c.source);
  }
  change(fn: (s: State) => void) {
    const next = structuredClone(this.state());
    fn(next);
    reconcile(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      this.error.set('Could not save changes in this tab. Allow browser storage or try fewer photos.');
      return false;
    }
    this.error.set('');
    this.data.set(next);
    return true;
  }
  signIn(owner: Owner) {
    if (owner.suspended) {
      this.error.set('This demo account is suspended.');
      return false;
    }
    return this.change((s) => {
      if (!s.owners.some((o) => o.id === owner.id)) s.owners.push(owner);
      s.session = owner.id;
    });
  }
  update(
    patch: Partial<Pick<Owner, 'name' | 'city' | 'verified' | 'consentAt' | 'deletion' | 'blocked'>>,
  ) {
    return this.change((s) => Object.assign(s.owners.find((o) => o.id === s.session)!, patch));
  }
  saveDog(d: Dog) {
    const me = this.user();
    if (
      !me ||
      me.id !== d.owner ||
      me.suspended ||
      (d.status === 'Published' && publicationIssue(d, me))
    )
      return false;
    return this.change((s) => {
      s.dogs = [
        { ...structuredClone(d), updated: Date.now() },
        ...s.dogs.filter((old) => old.id !== d.id),
      ];
    });
  }
  notify(s: State, user: string, text: string, link: string) {
    s.activity.unshift({ id: crypto.randomUUID(), user, text, link, read: false });
  }
  request(source: string, target: string, intro: string) {
    const a = this.dog(source),
      b = this.dog(target);
    if (
      !a ||
      !b ||
      a.owner !== this.user()?.id ||
      !canPair(this.state(), a, b) ||
      activePair(this.threads(), source, target)
    )
      return;
    const id = crypto.randomUUID();
    if (
      this.change((s) => {
        s.connections.unshift({ id, source, target, intro, status: 'Pending', messages: [] });
        this.notify(s, b.owner, a.name + '’s owner sent a connection request.', '/connections/' + id);
      })
    )
      return id;
    return;
  }
  transition(id: string, status: Status) {
    const c = this.threads().find((t) => t.id === id);
    if (!c || !allowedTransition(c.status, status, this.sender(c)) || this.user()?.suspended) return;
    if (status === 'Accepted' && !canPair(this.state(), this.dog(c.source), this.dog(c.target))) return;
    this.change((s) => {
      s.connections.find((t) => t.id === id)!.status = status;
      this.notify(
        s,
        this.other(c).owner,
        'Connection ' + status.toLowerCase() + ' by ' + this.user()!.name + '.',
        '/connections/' + id,
      );
    });
  }
  send(id: string, body: string) {
    const c = this.threads().find((t) => t.id === id);
    const text = body.trim();
    if (
      !c ||
      c.status !== 'Accepted' ||
      !text ||
      text.length > 1000 ||
      this.user()?.suspended ||
      this.owner(this.other(c).owner).suspended
    )
      return false;
    const now = Date.now();
    if (c.messages.filter((m) => m.sender === this.user()?.id && now - m.time < 10000).length >= 5) {
      this.error.set('Please wait a few seconds before sending another message.');
      return false;
    }
    return this.change((s) => {
      s.connections
        .find((t) => t.id === id)!
        .messages.push({ id: crypto.randomUUID(), sender: s.session, text, time: now });
      this.notify(
        s,
        this.other(c).owner,
        'New message from ' + this.user()!.name + '.',
        '/messages/' + id,
      );
    });
  }
  clear() {
    sessionStorage.removeItem(key);
    this.data.set(demo());
    this.error.set('');
  }
}
