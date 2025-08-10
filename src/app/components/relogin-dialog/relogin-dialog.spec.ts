import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReloginDialog } from './relogin-dialog';

describe('ReloginDialog', () => {
  let component: ReloginDialog;
  let fixture: ComponentFixture<ReloginDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReloginDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReloginDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
