import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { ProductDetailComponent } from '../product-detail/product-detail.component';
import { ProductService } from '../product.service';
import { catchError, EMPTY, tap } from 'rxjs';

@Component({
    selector: 'pm-product-list',
    templateUrl: './product-list.component.html',
    standalone: true,
    imports: [AsyncPipe, CommonModule, ProductDetailComponent]
})
export class ProductListComponent {

  pageTitle = 'Products';
  errorMessage = '';

  private productServce = inject(ProductService);

  // Products
  readonly products$ = this.productServce.products$
      .pipe(
        catchError(err => {
          this.errorMessage = err;
          return EMPTY;
        })
  );

  // Selected product id to highlight the entry
  selectedProductId: number = 0;
  readonly selectedProductId$ = this.productServce.productSelected$;

  onSelected(productId: number): void {
    this.productServce.productSelected(productId);
  }

}
