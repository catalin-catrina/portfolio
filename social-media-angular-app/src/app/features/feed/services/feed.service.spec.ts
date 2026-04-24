import { TestBed } from '@angular/core/testing';

import { FeedService } from './feed.service';
import { Firestore } from '@angular/fire/firestore';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { signal } from '@angular/core';

jest.mock('@angular/fire/firestore', () =>
  require('../../../shared/helpers/firestore-mocks').firestoreMockFactory()
);

describe('FeedService', () => {
  let service: FeedService;
  let firestoreMock;
  let authMock: { getUser: jest.Mock };
  let resetSpy: jest.SpyInstance;
  let initSpy: jest.SpyInstance;
  const userSig = signal<{ uid: string } | null>(null);

  beforeEach(() => {
    jest.clearAllMocks();

    authMock = { getUser: jest.fn().mockReturnValue(userSig) };
    firestoreMock = {};

    resetSpy = jest
      .spyOn(FeedService.prototype as any, 'resetFeed')
      .mockImplementation(() => {});
    initSpy = jest
      .spyOn(FeedService.prototype as any, 'initializeFeed')
      .mockImplementation(() => {});

    TestBed.configureTestingModule({
      providers: [
        { provide: Firestore, useValue: firestoreMock },
        { provide: AuthenticationService, useValue: authMock },
      ],
    });
    service = TestBed.inject(FeedService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call resetFeed() and initializeFeed() if there is a user', () => {
    userSig.set({ uid: '123' });

    TestBed.flushEffects();

    expect(resetSpy).toHaveBeenCalled();
    expect(initSpy).toHaveBeenCalled();
  });
});
