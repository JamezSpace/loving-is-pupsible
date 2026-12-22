import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { Store } from '../core/store';
import { Report } from '../core/models';

@Component({
  imports: [RouterLink, RouterLinkActive],
  template: ` <section class="wrap narrow page">
    <h1>Moderation</h1>
    <nav class="tabs">
      <a routerLink="/admin/reports" routerLinkActive="active">Reports</a>
      <a routerLink="/admin/dogs" routerLinkActive="active">Dogs</a>
      <a routerLink="/admin/users" routerLinkActive="active">Owners</a>
    </nav>
    @switch (section) {
      @case ('reports') {
        @for (r of s.state().reports; track r.id) {
          <article class="panel stack">
            <h3>{{ r.reason }} · {{ r.type }}</h3>
            <strong>{{ subject(r) }}</strong>
            <span>{{ r.details || 'No details added.' }}</span>
            @if (r.resolution) {
              <span>Resolved · {{ r.resolution }}</span>
            } @else {
              <form class="stack" (submit)="$event.preventDefault(); resolve(r.id, reason.value)">
                <label>Decision and reason<textarea #reason required maxlength="500"></textarea></label>
                <button class="btn">Resolve report</button>
              </form>
            }
          </article>
        } @empty {
          <div class="empty">No reports in this tab.</div>
        }
      }
      @case ('dogs') {
        @for (d of s.state().dogs; track d.id) {
          <div class="item">
            @if (d.photos.length) {
              <img class="thumb" [src]="d.photos[0]" alt="" />
            }
            <div>
              <strong>{{ d.name || 'Untitled dog' }}</strong
              ><br />{{ s.owner(d.owner).name }} · {{ d.status }}
            </div>
            <button class="btn" (click)="toggleDog(d.id)">{{ d.hidden ? 'Restore' : 'Hide' }}</button>
          </div>
        }
      }
      @case ('users') {
        @for (o of s.state().owners; track o.id) {
          @if (!o.admin) {
            <div class="item">
              <div>
                <strong>{{ o.name }}</strong
                ><br />{{ o.city }}{{ o.deletion ? ' · Deletion requested' : '' }}
              </div>
              <button class="btn" (click)="toggleOwner(o.id)">
                {{ o.suspended ? 'Restore' : 'Suspend' }}
              </button>
            </div>
          }
        }
      }
    }
  </section>`,
})
export class Admin {
  s = inject(Store);
  section = inject(ActivatedRoute).snapshot.url[1].path;
  subject(r: Report) {
    if (r.type === 'dog')
      return this.s.dog(r.target).name + ' · ' + this.s.owner(this.s.dog(r.target).owner).name;
    if (r.type === 'owner') return this.s.owner(r.target).name;
    const message = this.s
      .state()
      .connections.flatMap((c) => c.messages)
      .find((m) => m.id === r.target);
    return message ? this.s.owner(message.sender).name + ' · ' + message.text : 'Message unavailable';
  }
  resolve(id: string, reason: string) {
    if (reason.trim() && this.s.user()?.admin)
      this.s.change((s) => (s.reports.find((r) => r.id === id)!.resolution = reason.trim()));
  }
  toggleDog(id: string) {
    if (this.s.user()?.admin)
      this.s.change((s) => {
        const d = s.dogs.find((d) => d.id === id)!;
        d.hidden = !d.hidden;
      });
  }
  toggleOwner(id: string) {
    if (this.s.user()?.admin)
      this.s.change((s) => {
        const o = s.owners.find((o) => o.id === id)!;
        if (!o.admin) o.suspended = !o.suspended;
      });
  }
}
