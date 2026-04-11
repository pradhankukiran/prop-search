import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ListingEditorPage } from './listing-editor-page';

describe('ListingEditorPage', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListingEditorPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('marks the form invalid when required fields are empty', () => {
    const fixture = TestBed.createComponent(ListingEditorPage);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component['form'].valid).toBe(false);
  });

  it('validates that title has at least 10 characters', () => {
    const fixture = TestBed.createComponent(ListingEditorPage);
    fixture.detectChanges();

    const form = fixture.componentInstance['form'];
    form.patchValue({ title: 'Short' });
    expect(form.controls.title.hasError('minlength')).toBe(true);

    form.patchValue({ title: 'A valid listing title here' });
    expect(form.controls.title.hasError('minlength')).toBe(false);
  });

  it('validates that price is at least 150000', () => {
    const fixture = TestBed.createComponent(ListingEditorPage);
    fixture.detectChanges();

    const form = fixture.componentInstance['form'];
    form.patchValue({ price: 100_000 });
    expect(form.controls.price.hasError('min')).toBe(true);

    form.patchValue({ price: 900_000 });
    expect(form.controls.price.hasError('min')).toBe(false);
  });

  it('computes projected payment from price', () => {
    const fixture = TestBed.createComponent(ListingEditorPage);
    fixture.detectChanges();

    const form = fixture.componentInstance['form'];
    form.patchValue({ price: 1_000_000 });
    fixture.detectChanges();

    expect(fixture.componentInstance['projectedPayment']()).toBe(Math.round(1_000_000 * 0.0055));
  });

  it('does not submit when the form is invalid', () => {
    const fixture = TestBed.createComponent(ListingEditorPage);
    fixture.detectChanges();

    fixture.componentInstance['submit']();
    expect(fixture.componentInstance['attemptedSubmit']()).toBe(true);
    expect(fixture.componentInstance['saving']()).toBe(false);
    http.expectNone('/api/managed-listings');
  });
});
