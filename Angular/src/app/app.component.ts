import { Component, signal } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

import UploadInfo from 'devextreme/file_management/upload_info';
import { ValueChangedEvent, UploadedEvent } from 'devextreme/ui/file_uploader';

import { AmazonGateway } from './services/amazon.gateway';
import { AmazonFileSystem } from './services/amazon.filesystem';
import { DxFileUploaderModule } from 'devextreme-angular/ui/file-uploader';
import { DxLoadPanelModule } from 'devextreme-angular/ui/load-panel';

@Component({
  selector: 'app-root',
  imports: [DxFileUploaderModule, DxLoadPanelModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  requests = signal<any[]>([]);

  wrapperClassName = signal('');

  loadPanelVisible = signal(true);

  downloadFileName = signal('');

  downloadUrl = signal('');

  gateway: AmazonGateway;

  amazon: AmazonFileSystem;

  downloadPanelVisible = signal(false);

  constructor(http: HttpClient) {
    const endpointUrl = 'https://localhost:52366/api/AmazonS3';
    this.gateway = new AmazonGateway(endpointUrl, this.onRequestExecuted.bind(this));
    this.amazon = new AmazonFileSystem(this.gateway);

    this.checkAmazonStatus(http);
    this.uploadChunk = this.uploadChunk.bind(this);
    this.abortUpload = this.abortUpload.bind(this);
    this.onUploaded = this.onUploaded.bind(this);
    this.onValueChanged = this.onValueChanged.bind(this);
  }

  async uploadChunk(file: File, uploadInfo: UploadInfo): Promise<any> {
    return this.amazon.uploadFileChunk(file, uploadInfo, undefined);
  }

  async abortUpload(file: File, uploadInfo?: UploadInfo): Promise<any> {
    return this.amazon.abortFileUpload(file, uploadInfo, undefined);
  }

  async onUploaded(e: UploadedEvent): Promise<any> {
    const url = await this.amazon.getPresignedDownloadUrl(e.file.name);
    this.downloadFileName.set(e.file.name);
    this.downloadUrl.set(url);
    this.downloadPanelVisible.set(true);
  }

  onValueChanged(_e: ValueChangedEvent): void {
    this.downloadPanelVisible.set(false);
    this.downloadFileName.set('');
    this.downloadUrl.set('');
  }

  onRequestExecuted({ method, urlPath, queryString }: { method: string; urlPath: string; queryString: string }): void {
    const request = { method, urlPath, queryString };
    this.requests.update((requests) => [request, ...requests]);
  }

  checkAmazonStatus(http: HttpClient): void {
    lastValueFrom(http.get<{ active: boolean }>('https://localhost:52366/api/AmazonS3/getItems'))
      .then((result) => {
        result.active = true;
        this.wrapperClassName.set(result.active ? 'show-widget' : 'show-message');
        this.loadPanelVisible.set(false);
      })
      .catch(() => { });
  }
}
