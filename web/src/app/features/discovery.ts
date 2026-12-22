import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { availability, breeds, canPair, eligible, locations, months } from '../core/models';
import { Icon } from '../shared/icon';
import { DogCard } from '../shared/card';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Icon, DogCard],
  template: ` <section class="wrap page">
    <div class="between">
      <h1>Discover dogs</h1>
      <a [routerLink]="s.user() ? '/my-dogs/new' : '/auth/register'" class="btn primary"
        ><i-pup name="plus" />Add your dog</a
      >
    </div>
    <form class="panel stack fields" [formGroup]="form">
      <div class="filters">
        <label>Search<input formControlName="q" type="search" placeholder="Name or breed" /></label>
        <label
          >City and state<select formControlName="city">
            <option value="">All locations</option>
            @for (l of places; track l.city) {
              <option [value]="l.city">{{ l.city }}, {{ l.state }}</option>
            }
          </select></label
        >
        <label
          >Breed<select formControlName="breed">
            <option value="">All breeds</option>
            @for (b of catalogue(); track b) {
              <option [value]="b">{{ b }}</option>
            }
          </select></label
        >
        <label
          >Sex<select formControlName="sex">
            <option value="">Any sex</option>
            <option>Female</option>
            <option>Male</option>
          </select></label
        >
      </div>
      @if (expanded()) {
        <div class="filters">
          <label>Minimum age (years)<input formControlName="min" type="number" min="0" /></label>
          <label>Maximum age (years)<input formControlName="max" type="number" min="0" /></label>
          <label
            >Availability<select formControlName="availability">
              <option value="">All statuses</option>
              @for (a of options; track a) {
                <option [value]="a">{{ a }}</option>
              }
            </select></label
          >
          <label
            >Health information<select formControlName="health">
              <option value="">All profiles</option>
              <option value="self">Has self-reported details</option>
            </select></label
          >
        </div>
        <small
          >Document verification is unavailable in this pilot preview. Speak to a vet before making
          breeding decisions.</small
        >
      }
      @if (mine().length) {
        <label
          >Find a potential partner for<select formControlName="source">
            <option value="">Browse without selecting a dog</option>
            @for (d of mine(); track d.id) {
              <option [value]="d.id">{{ d.name }} · {{ d.sex }}</option>
            }
          </select></label
        >
      }
      <div class="between">
        <button
          class="text-link"
          type="button"
          (click)="expanded.set(!expanded())"
          [attr.aria-expanded]="expanded()"
        >
          <i-pup name="filter" />{{ expanded() ? 'Fewer filters' : 'More filters' }}
        </button>
        <button type="button" (click)="clear()">Clear filters</button>
      </div>
    </form>
    <div class="between">
      <h2>
        {{ results().length }} {{ results().length === 1 ? 'dog' : 'dogs' }}
        {{ query().city ? 'in ' + query().city : 'across Nigeria' }}
      </h2>
      <small>Recently updated first</small>
    </div>
    <div class="cards">
      @for (d of results().slice(0, count()); track d.id) {
        <dog-card [dog]="d" [source]="query().source" />
      } @empty {
        <div class="empty">
          <h3>No dogs match those filters</h3>
          <p>Try another breed or include other locations.</p>
          <button class="btn" (click)="clear()">Show all dogs</button>
        </div>
      }
    </div>
    @if (count() < results().length) {
      <button class="btn" style="margin:24px auto" (click)="count.set(count() + 8)">
        Show more dogs
      </button>
    }
  </section>`,
})
export class Discovery {
  s = inject(Store);
  places = locations;
  options = availability;
  expanded = signal(false);
  count = signal(8);
  catalogue = computed(() =>
    [...new Set([...breeds, ...this.s.publicDogs().map((d) => d.breed)])].sort(),
  );
  mine = computed(() => this.s.mine().filter(eligible));
  form = inject(FormBuilder).nonNullable.group({
    city: 'Ibadan',
    q: '',
    breed: '',
    sex: '',
    min: '',
    max: '',
    source: '',
    availability: '',
    health: '',
  });
  changes = toSignal(this.form.valueChanges);
  query = computed(() => {
    this.changes();
    return this.form.getRawValue();
  });
  results = computed(() => {
    const f = this.query(),
      source = this.s.dog(f.source);
    return this.s
      .publicDogs()
      .filter(
        (d) =>
          (!f.city || d.city === f.city) &&
          (!f.breed || d.breed === f.breed) &&
          (!f.sex || d.sex === f.sex) &&
          (!f.availability || d.availability === f.availability) &&
          (!f.health || d.health || d.vaccination) &&
          (d.name + ' ' + d.breed).toLowerCase().includes(f.q.trim().toLowerCase()) &&
          months(d.birth) >= Number(f.min) * 12 &&
          (f.max == null || f.max === '' || months(d.birth) < (Number(f.max) + 1) * 12) &&
          (!source || canPair(this.s.state(), source, d)),
      );
  });
  clear() {
    this.form.reset({ city: '' });
    this.count.set(8);
  }
}

@Component({
  imports: [RouterLink, DogCard, Icon],
  template: ` <section class="wrap page">
    <div class="between">
      <h1>My dogs</h1>
      <a routerLink="/my-dogs/new" class="btn primary"><i-pup name="plus" />Add a dog</a>
    </div>
    @if (!s.user()?.verified) {
      <p class="notice">
        Verify your demo email in <a routerLink="/settings">Settings</a> to publish or connect.
      </p>
    }
    <div class="cards">
      @for (d of s.mine(); track d.id) {
        <dog-card [dog]="d" [owned]="true" />
      } @empty {
        <div class="empty">
          <h2>Introduce your first dog</h2>
          <p>Start with a photo and save your progress as a draft.</p>
          <a routerLink="/discover" class="btn">Browse dogs first</a>
        </div>
      }
    </div>
  </section>`,
})
export class MyDogs {
  s = inject(Store);
}
