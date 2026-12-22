import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Store } from '../core/store';
import { Connection } from '../core/models';
import { Icon } from '../shared/icon';
import { Safety } from '../shared/safety';

@Component({
  imports: [RouterLink, Icon],
  template: ` <section class="wrap narrow page">
    <h1>{{ messages ? 'Messages' : 'Connections' }}</h1>
    @if (!messages) {
      <nav class="tabs">
        @for (t of tabs; track t) {
          <button [class.active]="tab() === t" [attr.aria-pressed]="tab() === t" (click)="tab.set(t)">
            {{ t }} ({{ list(t).length }})
          </button>
        }
      </nav>
    }
    @for (c of list(tab()); track c.id) {
      @let dog = s.other(c);
      <a class="item" [routerLink]="[messages ? '/messages' : '/connections', c.id]">
        <img class="thumb" [src]="dog.photos[0] || '/paw.svg'" alt="" />
        <div>
          <strong>{{ s.owner(dog.owner).name }} · {{ dog.name }}</strong>
          <div class="muted small">{{ summary(c).slice(0, 90) }}</div>
        </div>
        <span class="tag">{{ c.status }}</span
        ><i-pup name="arrow" />
      </a>
    } @empty {
      <div class="empty">
        <h2>{{ messages ? 'No conversations yet' : 'Nothing here yet' }}</h2>
        <p>
          {{
            messages
              ? 'An accepted connection opens a private conversation.'
              : 'Meet other dog owners by sending a connection request.'
          }}
        </p>
        <a routerLink="/discover" class="btn">Discover dogs</a>
      </div>
    }
  </section>`,
})
export class Inbox {
  s = inject(Store);
  messages = inject(ActivatedRoute).snapshot.url[0].path === 'messages';
  tabs = ['Incoming', 'Outgoing', 'Accepted', 'History'];
  tab = signal('Incoming');
  list(t: string) {
    const items = this.s.threads();
    if (this.messages)
      return items
        .filter((c) => ['Accepted', 'Closed'].includes(c.status))
        .sort((a, b) => (b.messages.at(-1)?.time ?? 0) - (a.messages.at(-1)?.time ?? 0));
    return items.filter((c) =>
      c.status === 'Pending'
        ? this.s.sender(c)
          ? t === 'Outgoing'
          : t === 'Incoming'
        : c.status === 'Accepted'
          ? t === 'Accepted'
          : t === 'History',
    );
  }
  summary(c: Connection) {
    if (this.messages) return c.messages.at(-1)?.text || 'Start a conversation';
    return this.s.dog(c.source).name + ' → ' + this.s.dog(c.target).name;
  }
}

@Component({
  imports: [RouterLink, ReactiveFormsModule, DatePipe, Safety],
  styles: [
    `
      .thread {
        display: flex;
        flex-direction: column;
        gap: 18px;
        max-height: 53vh;
        overflow: auto;
        padding: 10px 4px;
      }
      .bubble {
        max-width: 80%;
        align-self: flex-start;
      }
      .bubble p {
        background: #f2f4ed;
        padding: 12px 18px;
        border-radius: 14px;
        margin: 0 0 5px;
        white-space: pre-wrap;
      }
      .mine {
        align-self: flex-end;
      }
      .mine p {
        background: var(--pine);
        color: white;
      }
      .composer {
        display: flex;
        align-items: flex-end;
        gap: 10px;
      }
      .composer label {
        flex: 1;
      }
      .composer textarea {
        min-height: 52px;
      }
    `,
  ],
  template: ` <section class="wrap narrow page stack">
    @if (thread(); as c) {
      @let other = s.other(c);
      <a [routerLink]="chat ? '/messages' : '/connections'">← {{ chat ? 'Messages' : 'Connections' }}</a>
      <div class="between">
        <div class="row">
          @if (other.photos.length) {
            <img class="thumb" [src]="other.photos[0]" alt="" />
          }
          <div>
            <h2>{{ s.owner(other.owner).name }}</h2>
            <span>{{ s.dog(c.source).name }} & {{ s.dog(c.target).name }}</span>
          </div>
        </div>
        <span class="tag">{{ c.status }}</span>
      </div>
      @if (chat) {
        <a [routerLink]="['/connections', c.id]">Connection details</a>
        <div class="panel stack">
          <small>Keep your exact address private. Never send deposits.</small>
          <div class="thread" #log role="log" aria-label="Messages">
            @if (c.messages.length > limit()) {
              <button (click)="older()">Load older messages</button>
            }
            @for (m of c.messages.slice(-limit()); track m.id) {
              <div class="bubble" [class.mine]="m.sender === s.user()?.id">
                <p>{{ m.text }}</p>
                <small>{{ m.time | date: 'medium' }}</small>
                @if (m.sender !== s.user()?.id) {
                  <safety-actions type="message" [target]="m.id" />
                }
              </div>
            } @empty {
              <span>Say hello to {{ s.owner(other.owner).name }}.</span>
            }
          </div>
          @if (c.status === 'Accepted' && !s.owner(other.owner).suspended) {
            <form class="composer" (submit)="$event.preventDefault(); send(c, log)">
              <label
                >Message<textarea
                  rows="1"
                  [formControl]="body"
                  maxlength="1000"
                  placeholder="Write a message…"
                ></textarea>
              </label>
              <button class="btn primary" [disabled]="!body.value.trim()">Send</button>
            </form>
          } @else {
            <span class="notice">This conversation is read-only.</span>
          }
        </div>
      } @else {
        <div class="panel stack">
          <a [routerLink]="['/dogs', other.id]">View {{ other.name }}’s profile →</a>
          <strong>Introduction from {{ s.owner(s.dog(c.source).owner).name }}</strong>
          <span>{{ c.intro || 'No introduction added.' }}</span>
          @if (c.status === 'Pending') {
            @if (s.sender(c)) {
              <button class="btn" (click)="s.transition(c.id, 'Withdrawn')">Withdraw request</button>
            } @else {
              <small
                >Accepting opens a private conversation. It creates no obligation to meet or
                breed.</small
              >
              <div class="actions">
                <button class="btn primary" (click)="s.transition(c.id, 'Accepted')">
                  Accept request</button
                ><button class="btn" (click)="s.transition(c.id, 'Declined')">Decline</button>
              </div>
            }
          } @else if (c.status === 'Accepted' || c.status === 'Closed') {
            <a class="btn primary" [routerLink]="['/messages', c.id]">{{
              c.status === 'Closed' ? 'Read conversation' : 'Open conversation'
            }}</a>
          }
        </div>
      }
      @if (c.status === 'Accepted') {
        <button class="danger" (click)="close.showModal()">Close connection</button>
        <dialog #close>
          <h3>Close this connection?</h3>
          <p>Both owners can still read past messages. Neither can send new ones.</p>
          <div class="actions">
            <button class="btn" (click)="close.close()">Cancel</button
            ><button class="danger" (click)="s.transition(c.id, 'Closed'); close.close()">
              Confirm closure
            </button>
          </div>
        </dialog>
      }
      <safety-actions type="owner" [target]="other.owner" [owner]="other.owner" />
    } @else {
      <h1>Conversation unavailable</h1>
      <a routerLink="/connections">View my connections</a>
    }
  </section>`,
})
export class Thread {
  s = inject(Store);
  route = inject(ActivatedRoute).snapshot;
  chat = this.route.url[0].path === 'messages';
  thread = computed(() =>
    this.s
      .threads()
      .find(
        (c) =>
          c.id === this.route.params['id'] && (!this.chat || ['Accepted', 'Closed'].includes(c.status)),
      ),
  );
  body = new FormControl('', { nonNullable: true });
  limit = signal(20);
  older() {
    this.limit.update((n) => n + 20);
  }
  send(c: Connection, log: HTMLElement) {
    if (this.s.send(c.id, this.body.value)) {
      this.body.reset();
      requestAnimationFrame(() => (log.scrollTop = log.scrollHeight));
    }
  }
}

@Component({
  imports: [RouterLink, Icon],
  template: ` <section class="wrap narrow page">
    <div class="between">
      <h1>Notifications</h1>
      @if (unread()) {
        <button (click)="read()">Mark all read</button>
      }
    </div>
    @for (n of s.activity(); track n.id) {
      <a class="item" [routerLink]="n.link" (click)="read(n.id)">
        <i-pup name="bell" />
        <div>{{ n.text }}</div>
        @if (!n.read) {
          <span class="tag">New</span>
        }
        <i-pup name="arrow" />
      </a>
    } @empty {
      <div class="empty">Requests, replies and new messages will appear here.</div>
    }
  </section>`,
})
export class Notifications {
  s = inject(Store);
  unread = computed(() => this.s.activity().some((n) => !n.read));
  read(id?: string) {
    this.s.change((s) =>
      s.activity.forEach((n) => {
        if (n.user === s.session && (!id || id === n.id)) n.read = true;
      }),
    );
  }
}
