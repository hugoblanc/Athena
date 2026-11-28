import { Component, OnInit, ViewChild } from "@angular/core";
import { IonInfiniteScroll, ModalController } from "@ionic/angular";
import { InputChangeEventDetail } from "@ionic/core/dist/types/interface";
import { StorageService } from "../../provider/helper/storage.service";
import { MixedContent } from "../../provider/content/mixed-content";
import { MixedContentService } from "../../provider/content/mixed-content.service";
import { FeedFilterModalComponent } from "./feed-filter-modal/feed-filter-modal.component";
import { SecondaryMenuService } from "../../provider/secondary-menu.service";

@Component({
  selector: "app-feed",
  templateUrl: "feed.page.html",
  styleUrls: ["feed.page.scss"],
})
export class FeedPage implements OnInit {
  private static FEED_FILTER_KEY = 'FEED_FILTER_MEDIA_KEYS';

  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  contents: MixedContent[] = [];
  hasActiveFilter = false;
  /** Vrai si le dernier chargement a échoué : on affiche un message et « Réessayer ». */
  loadError = false;

  private page: number | undefined = 1;
  private size = 15;
  private terms = "";
  private mediaKeys: string[] = [];

  constructor(
    public mixedContentService: MixedContentService,
    private modalController: ModalController,
    private storageService: StorageService,
    private secondaryMenu: SecondaryMenuService
  ) { }

  openMoreMenu() {
    this.secondaryMenu.open();
  }

  ngOnInit(): void {
    this.loadFilterPreferences();
  }

  searchTermsChanged(terms: CustomEvent<InputChangeEventDetail>) {
    this.terms = terms.detail.value ?? '';
    this.initSearch();
  }

  loadNextContent(event?: any) {
    if (this.page === undefined) {
      console.log("End of page");
      return;
    }

    const mediaKeysParam = this.mediaKeys.length > 0 ? this.mediaKeys.join(',') : undefined;

    this.mixedContentService
      .getLastFeedContent(this.page, this.size, this.terms, mediaKeysParam)
      .subscribe({
        next: (pageResult) => {
          this.loadError = false;
          this.contents.push(...pageResult.objects);
          this.page = pageResult.next;
          if (event) {
            event.target.complete();
          }
          this.setInfiniteScrollEnded(pageResult.next === undefined);
        },
        error: () => this.onLoadError(event),
      });
  }

  /**
   * Relance le chargement depuis la page qui a échoué (la page n'avance qu'en
   * cas de succès). L'infinite scroll reste désactivé jusqu'à la réponse, sinon
   * il redemande la même page en parallèle.
   */
  retry() {
    this.loadError = false;
    this.loadNextContent();
  }

  /**
   * Tirer pour rafraîchir : le fil et la pagination ne sont remplacés qu'en cas
   * de succès, pour qu'un rafraîchissement hors ligne ne vide pas le fil.
   */
  doRefresh(event: any) {
    this.loadError = false;
    const mediaKeysParam = this.mediaKeys.length > 0 ? this.mediaKeys.join(',') : undefined;

    this.mixedContentService
      .getLastFeedContent(1, this.size, this.terms, mediaKeysParam)
      .subscribe({
        next: (pageResult) => {
          this.contents = pageResult.objects;
          this.page = pageResult.next;
          event.target.complete();
          this.setInfiniteScrollEnded(pageResult.next === undefined);
        },
        error: () => this.onLoadError(event),
      });
  }

  /**
   * Arrête le spinner (infinite scroll ou refresher) et désactive l'infinite
   * scroll, sinon il se redéclenche en boucle sur une liste vide.
   */
  private onLoadError(event?: any) {
    this.loadError = true;
    event?.target?.complete();
    if (this.infiniteScroll) {
      this.infiniteScroll.disabled = true;
    }
  }

  private initSearch() {
    this.loadError = false;
    this.page = 1;
    this.contents = [];
    this.loadNextContent();
  }

  /** L'état de l'infinite scroll n'est décidé qu'à la réponse du serveur. */
  private setInfiniteScrollEnded(ended: boolean) {
    if (this.infiniteScroll) {
      this.infiniteScroll.disabled = ended;
    }
  }

  private loadFilterPreferences() {
    this.storageService.get<string[]>(FeedPage.FEED_FILTER_KEY)
      .subscribe((savedKeys) => {
        if (savedKeys && savedKeys.length > 0) {
          this.mediaKeys = savedKeys;
          this.hasActiveFilter = true;
        }
        this.initSearch();
      });
  }

  async openFilterModal() {
    const modal = await this.modalController.create({
      component: FeedFilterModalComponent,
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.hasChanges) {
      this.mediaKeys = data.selectedKeys;
      this.hasActiveFilter = this.mediaKeys.length > 0 && this.mediaKeys.length < this.getTotalMediaCount();
      this.initSearch();
    }
  }

  private getTotalMediaCount(): number {
    // Estimation du nombre total de médias
    // Cette valeur sera comparée avec le nombre de médias sélectionnés
    return 50; // Valeur par défaut suffisamment grande
  }
}
