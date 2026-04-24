import { inject, Injectable } from '@angular/core';
import {
  addDoc,
  collection,
  doc,
  Firestore,
  getDoc,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Post } from '../models/post.interface';
import { NotificationsService } from '../../../core/widgets/notifications/services/notifications.service';
import { ProfileService } from '../../../shared/services/profile.service';

@Injectable({
  providedIn: 'root',
})
export class PostSharingService {
  private firestore = inject(Firestore);
  private notificationsService = inject(NotificationsService);
  private profileService = inject(ProfileService);

  async sharePost(
    userId: string,
    post: Post,
    description: string
  ): Promise<Post | null> {
    const userProfile = this.profileService.userProfile();
    const postsCollection = collection(this.firestore, 'posts');
    
    if (userProfile && userProfile.displayName) {
      const newPostRef = await addDoc(postsCollection, {
        userId: userId,
        userName: userProfile.displayName,
        post: description,
        imageUrl: post.imageUrl,
        createdAt: serverTimestamp(),
        likesCount: 0,
        isShared: true,
        originalPost: post.post,
        originalPoster: post.userName,
        originalPostId: post.id,
      });

      const oldPostRef = doc(this.firestore, `posts/${post.id}`);
      const oldPostSnap = await getDoc(oldPostRef);
      const newPostSnap = await getDoc(newPostRef);

      const oldPost = oldPostSnap.data() as Post;
      const newPost = newPostSnap.data() as Post;

      const resourceId = newPostSnap.id;
      const fromName = newPost.userName;
      const toId = oldPost.userId;
      const toName = oldPost.userName;

      this.notificationsService.createNotification(
        resourceId,
        userId,
        fromName,
        toId,
        toName,
        'share'
      );

      return newPost;
    }

    return null;
  }
}
