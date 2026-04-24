import { TestBed } from '@angular/core/testing';

import { PostSharingService } from './post-sharing.service';
import { NotificationsService } from '../../../core/widgets/notifications/services/notifications.service';
import { ProfileService } from '../../../shared/services/profile.service';
import { addDoc, collection, Firestore, getDoc } from '@angular/fire/firestore';

jest.mock('@angular/fire/firestore', () =>
  require('../../../shared/helpers/firestore-mocks').firestoreMockFactory()
);

describe('PostSharingService', () => {
  let service: PostSharingService;
  let mockNotificationsService: { createNotification: jest.Mock };
  let mockProfileService: { userProfile: jest.Mock };
  let firestoreMock;
  const token = (label: string) => Object.freeze({ __t: label });

  beforeEach(() => {
    jest.clearAllMocks();

    firestoreMock = {};
    mockNotificationsService = {
      createNotification: jest.fn(),
    };
    mockProfileService = {
      userProfile: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: NotificationsService, useValue: mockNotificationsService },
        { provide: ProfileService, useValue: mockProfileService },
        { provide: Firestore, useValue: firestoreMock },
      ],
    });
    service = TestBed.inject(PostSharingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should create a new post document when the profile service returns an user', async () => {
    const userProfile = { displayName: 'test' };
    mockProfileService.userProfile.mockReturnValue(userProfile);

    const colRef = token('COL:posts');
    (collection as jest.Mock).mockReturnValue(colRef);

    const newPostRef = token('DOC:new-post');
    (addDoc as jest.Mock).mockResolvedValue(newPostRef);

    const newPostSnap = {
      data: () => ({ userId: 'userid-123', userName: userProfile.displayName }),
    };
    const oldPostSnap = { data: () => ({ userName: userProfile.displayName }) };
    (getDoc as jest.Mock)
      .mockResolvedValue(oldPostSnap)
      .mockResolvedValue(newPostSnap);

    const newPost = await service.sharePost(
      newPostSnap.data().userId,
      expect.any(Object),
      'my-post-description'
    );

    const addDocResult = await (addDoc as jest.Mock).mock.results[0].value;

    expect(collection).toHaveBeenCalled();
    expect(collection).toHaveReturnedWith(colRef);
    expect(collection).toHaveBeenCalled();
    expect((collection as jest.Mock).mock.calls.length).toBe(1);
    expect((collection as jest.Mock).mock.calls[0].length).toBe(2);
    expect((collection as jest.Mock).mock.invocationCallOrder[0]).toBeLessThan(
      (addDoc as jest.Mock).mock.invocationCallOrder[0]
    );
    expect(addDoc).toHaveBeenCalled();
    expect((addDoc as jest.Mock).mock.calls.length).toBe(1);
    expect((getDoc as jest.Mock).mock.calls.length).toBe(2);
    expect(addDocResult).toEqual(newPostRef);
    expect(newPost).toBeTruthy();
    expect(newPost).toEqual(expect.objectContaining({ userId: 'userid-123' }));
  });

  it('should not call addDoc when the profile service does not return an user', async () => {
    mockProfileService.userProfile.mockReturnValue(undefined);

    await service.sharePost('user-id', expect.any(Object), 'description');

    expect(addDoc).not.toHaveBeenCalled();
  });
});
