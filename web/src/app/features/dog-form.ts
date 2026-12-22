import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { age, availability, blankDog, breeds, Dog, locations, publicationIssue } from '../core/models';

async function compress(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)
    throw Error('Choose JPEG, PNG or WebP files up to 5 MB each.');
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/webp', 0.78);
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  template: ` <section class="wrap narrow page">
    @if (!original) {
      <h1>Dog unavailable</h1>
      <a routerLink="/my-dogs">Back to my dogs</a>
    } @else {
      <a routerLink="/my-dogs" class="text-link">← My dogs</a>
      <h1>{{ id ? 'Edit dog' : 'Add a dog' }}</h1>
      <form class="panel stack" [formGroup]="form" (ngSubmit)="save('Published')">
        <h2>Photos</h2>
        <small
          >The first photo is the cover. Choose up to five JPEG, PNG or WebP files, 5 MB each. Use test
          images only.</small
        >
        <div class="row">
          @for (photo of photos(); track $index) {
            <div class="stack">
              <img class="thumb" [src]="photo" alt="Dog preview" />
              <button
                type="button"
                (click)="remove($index)"
                [attr.aria-label]="'Remove photo ' + ($index + 1)"
              >
                Remove
              </button>
            </div>
          }
        </div>
        <label
          >Choose photos<input
            type="file"
            [disabled]="busy() || photos().length >= 5"
            accept="image/jpeg,image/png,image/webp"
            multiple
            (change)="upload($event)"
        /></label>
        @if (busy()) {
          <span role="status">Preparing photos…</span>
        }
        @if (photoError()) {
          <span role="alert" class="danger">{{ photoError() }}</span>
        }
        <h2 class="divider">About your dog</h2>
        <div class="field-grid">
          <label>Name<input formControlName="name" maxlength="50" /></label>
          <label
            >Breed<input
              formControlName="breed"
              maxlength="60"
              list="breeds"
              placeholder="Select or enter a breed"
          /></label>
          <datalist id="breeds">
            @for (b of breeds; track b) {
              <option [value]="b"></option>
            }
          </datalist>
          <label
            >Sex<select formControlName="sex">
              <option value="">Choose sex</option>
              <option>Female</option>
              <option>Male</option>
            </select></label
          >
          <label>Birth date<input type="date" formControlName="birth" [max]="today" /></label>
          <label class="full"
            ><input type="checkbox" formControlName="estimated" />This birth date is an estimate.</label
          >
          <label
            >City and state<select formControlName="city">
              @for (l of places; track l.city) {
                <option [value]="l.city">{{ l.city }}, {{ l.state }}</option>
              }
            </select></label
          >
          <label
            >Breeding availability<select formControlName="availability">
              @for (a of options; track a) {
                <option [value]="a">{{ a }}</option>
              }
            </select></label
          >
        </div>
        <label
          ><input type="checkbox" formControlName="mature" />I confirm my dog has reached adult
          maturity.</label
        >
        <small
          >Requests require declared maturity, an age of at least 18 months in this demo and open
          availability. Consult a vet for individual guidance.</small
        >
        <details>
          <summary>More details & health history (optional)</summary>
          <div class="field-grid">
            <label>Colour<input formControlName="colour" maxlength="60" /></label>
            <label
              >Weight (kg)<input
                inputmode="decimal"
                formControlName="weight"
                pattern="[0-9]+([.][0-9]+)?"
            /></label>
            <label>Temperament<input formControlName="temperament" maxlength="120" /></label>
            <label>Pedigree claim<input formControlName="pedigree" maxlength="120" /></label>
            <label
              >Last vaccination<input type="date" formControlName="vaccination" [max]="today"
            /></label>
            <label
              >Previous litters<input inputmode="numeric" pattern="[0-9]+" formControlName="litters"
            /></label>
            <label class="full"
              >Public health notes<textarea formControlName="health" maxlength="600"></textarea>
            </label>
          </div>
        </details>
        <small
          >Published information is public and self-reported. Leave out addresses, phone numbers and
          private records.</small
        >
        <label
          ><input type="checkbox" formControlName="accurate" />I confirm the information is
          accurate.</label
        >
        <details>
          <summary>Preview profile</summary>
          @if (photos().length) {
            <img [src]="photos()[0]" width="240" alt="Cover preview" />
          }
          <h3>{{ value().name || 'Untitled dog' }}</h3>
          <p>{{ value().breed }} · {{ value().sex }} · {{ age(value()) }} · {{ value().city }}</p>
          <p>{{ value().availability }} · {{ value().temperament }}</p>
          <strong>Self-reported health</strong>
          <p>{{ value().health || 'No notes shared' }}</p>
        </details>
        @if (error()) {
          <span role="alert" class="danger">{{ error() }}</span>
        }
        <div class="actions">
          <button class="btn primary" [disabled]="busy()">
            {{ original.status === 'Published' ? 'Save changes' : 'Publish profile' }}
          </button>
          @if (original.status !== 'Published') {
            <button type="button" class="btn" [disabled]="busy()" (click)="save('Draft')">
              Save draft
            </button>
          }
        </div>
      </form>
    }
  </section>`,
})
export class DogForm {
  s = inject(Store);
  router = inject(Router);
  id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  initial = blankDog(this.s.user()!);
  original = this.id ? this.s.mine().find((d) => d.id === this.id) : this.initial;
  d = this.original ?? this.initial;
  options = availability;
  places = locations;
  breeds = breeds;
  age = age;
  today = new Date().toLocaleDateString('sv-SE');
  photos = signal(this.d.photos);
  busy = signal(false);
  error = signal('');
  photoError = signal('');
  form = inject(FormBuilder).nonNullable.group({
    name: this.d.name,
    breed: this.d.breed,
    sex: this.d.sex,
    birth: this.d.birth,
    estimated: this.d.estimated,
    city: this.d.city,
    availability: this.d.availability,
    mature: this.d.mature,
    accurate: false,
    colour: this.d.colour,
    weight: this.d.weight,
    litters: this.d.litters,
    temperament: this.d.temperament,
    health: this.d.health,
    vaccination: this.d.vaccination,
    pedigree: this.d.pedigree,
  });
  async upload(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    this.busy.set(true);
    this.photoError.set('');
    try {
      if (files.length + this.photos().length > 5) throw Error('Add up to five photos.');
      const next: string[] = [];
      for (const file of files) next.push(await compress(file));
      this.photos.update((existing) => existing.concat(next));
    } catch (e) {
      this.photoError.set(
        e instanceof Error && !(e instanceof DOMException)
          ? e.message
          : 'Could not read that image. Try a different file.',
      );
    } finally {
      input.value = '';
      this.busy.set(false);
    }
  }
  remove(index: number) {
    this.photos.update((p) => p.filter((_, i) => i !== index));
  }
  value(): Dog {
    const f = this.form.getRawValue();
    return { ...this.d, ...f, breed: f.breed.trim(), name: f.name.trim(), photos: this.photos() };
  }
  save(status: Dog['status']) {
    if (this.busy() || !this.original) return;
    const d = { ...this.value(), status };
    if (
      this.form.invalid ||
      (d.weight && !(Number(d.weight) > 0)) ||
      d.vaccination > this.today ||
      d.birth > this.today ||
      (d.vaccination && d.vaccination < d.birth)
    ) {
      this.error.set(
        'Check dates, weight and litter count. Use past dates, a positive weight and a whole number for litters.',
      );
      return;
    }
    this.error.set(status === 'Published' ? publicationIssue(d, this.s.user()!) : '');
    if (!this.error() && this.s.saveDog(d)) this.router.navigate(['/dogs', d.id]);
  }
}
