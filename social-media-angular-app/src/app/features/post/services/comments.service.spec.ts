import { TestBed } from '@angular/core/testing';

import { CommentsService } from './comments.service';
import {
  addDoc,
  collection,
  Firestore,
  getDoc,
  onSnapshot,
  query,
} from '@angular/fire/firestore';
import { ProfileService } from '../../../shared/services/profile.service';
import { NotificationsService } from '../../../core/widgets/notifications/services/notifications.service';
import { firestoreMockFactory } from '../../../shared/helpers/firestore-mocks';

jest.mock('@angular/fire/firestore', () =>
  require('../../../shared/helpers/firestore-mocks').firestoreMockFactory()
);

describe('CommentsService', () => {
  let service: CommentsService;
  let mockProfileService: { userProfile: jest.Mock; fetchUserById: jest.Mock };
  let mockNotificationsService: { createNotification: jest.Mock };
  let mockFirestore;
  const token = (label: string) => Object.freeze({ __t: label });

  beforeEach(() => {
    jest.clearAllMocks();

    mockProfileService = {
      userProfile: jest.fn().mockReturnValue({ displayName: 'user 1' }),
      fetchUserById: jest.fn().mockResolvedValue({ displayName: 'user 2' }),
    };
    mockNotificationsService = { createNotification: jest.fn() };
    mockFirestore = {};

    TestBed.configureTestingModule({
      providers: [
        { provide: ProfileService, useValue: mockProfileService },
        { provide: NotificationsService, useValue: mockNotificationsService },
        { provide: Firestore, useValue: mockFirestore },
      ],
    });
    service = TestBed.inject(CommentsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should create a comment to a post', async () => {
    const colRef = token('COL:comments');
    const newComRef = token('DOC:new-comment');
    (collection as jest.Mock).mockReturnValue(colRef);
    (addDoc as jest.Mock).mockResolvedValue(newComRef);
    (getDoc as jest.Mock)
      .mockResolvedValueOnce({
        data: () => ({ comment: 'new comment' }),
      })
      .mockResolvedValueOnce({ data: () => ({ id: 'my-doc', userId: '456' }) });

    await service.postComment('nice post', '123', 'user', '456');

    expect(collection).toHaveBeenCalled();
    expect(addDoc).toHaveBeenCalled();
    expect(addDoc).toHaveBeenCalledWith(colRef, expect.any(Object));
    expect(getDoc).toHaveBeenCalled();
    expect((getDoc as jest.Mock).mock.calls.length).toBe(2);
  });

  it('should emit a notification after creating a comment', async () => {
    const colRef = token('COL:comments');
    const newComRef = token('DOC:new-comment');
    (collection as jest.Mock).mockReturnValue(colRef);
    (addDoc as jest.Mock).mockResolvedValue(newComRef);
    (getDoc as jest.Mock)
      .mockResolvedValueOnce({ data: () => ({ comment: 'new comment' }) })
      .mockResolvedValueOnce({ data: () => ({ id: 'my-doc', userId: '456' }) });

    await service.postComment('nice post', '123', 'user', '456');

    expect(collection).toHaveBeenCalled();
    expect(addDoc).toHaveBeenCalled();
    expect(addDoc).toHaveBeenCalledWith(colRef, expect.any(Object));
    expect(getDoc).toHaveBeenCalledTimes(2);
    expect(mockNotificationsService.createNotification).toHaveBeenCalled();
    expect(mockNotificationsService.createNotification).toHaveBeenCalledTimes(
      1
    );
  });

  it('returns all comments of a post', async () => {
    (collection as jest.Mock).mockReturnValue({});
    (query as jest.Mock).mockReturnValue({});

    service.getCommentsAndUserByPostId('123').subscribe(() => {});

    expect(collection).toHaveBeenCalled();
    expect((collection as jest.Mock).mock.calls.length).toBe(1);
    expect(query).toHaveBeenCalled();
    expect(onSnapshot).toHaveBeenCalled();
    expect((onSnapshot as jest.Mock).mock.calls.length).toBe(1);
    expect((onSnapshot as jest.Mock).mock.calls[0].length).toBe(3);
    expect(onSnapshot).toHaveBeenCalledWith(
      expect.any(Object),
      expect.any(Function),
      expect.any(Function)
    );
  });
});
