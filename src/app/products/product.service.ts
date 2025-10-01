import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, map, tap, of, filter, throwError, switchMap, shareReplay, BehaviorSubject, combineLatest } from 'rxjs';
import { Product } from './product';
import { ProductData } from './product-data';
import { HttpErrorService } from '../utilities/http-error.service';
import { ReviewService } from '../reviews/review.service';
import { Review } from '../reviews/review';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsUrl = 'api/products';

  private http = inject(HttpClient);
  private errorService = inject(HttpErrorService);
  private reviewService = inject(ReviewService);

  private productSelectedSubject = new BehaviorSubject<number | undefined>(undefined);
  readonly productSelected$  = this.productSelectedSubject.asObservable(); // emit value

  readonly products$ = this.http.get<Product[]>(this.productsUrl)
      .pipe(
        tap((p) => console.log(JSON.stringify(p))),
        shareReplay(1),
        tap(() => console.log('After shareReplay')),
        catchError(err => this.handleError(err))  
      );
  
  readonly product2$ = this.productSelected$
      .pipe(
        filter(Boolean),
        switchMap(id => {
          const productUrl = this.productsUrl + '/' + id;    
          return this.http.get<Product>(productUrl)
            .pipe(
              tap(product => console.time(`Product ${product.id} load time`)),
              switchMap(product => this.getProductWithReviews(product).pipe(
                 tap(() => console.timeEnd(`Product ${product.id} load time`)) // ⏱ end timing
              )),
              catchError(err => this.handleError(err))
          );
        })
    );
  
  product$ = combineLatest([
    this.productSelected$,
    this.products$
  ]).pipe(
    map(([selectedProductId, products]) => 
      products.find( product => product.id === selectedProductId)
    ),
    filter(Boolean),
    tap(product => console.time(`Product ${product.id} load time`)),
    switchMap(product => this.getProductWithReviews(product).pipe(
      tap(() => console.timeEnd(`Product ${product.id} load time`)) // ⏱ end timing
    )),
    catchError(err => this.handleError(err))  
  );  

  productSelected(selectedProductId: number):void {
      this.productSelectedSubject.next(selectedProductId);
  }

  private getProductWithReviews(product: Product): Observable<Product> {
    if(product.hasReviews) {
      return this.http.get<Review[]>(this.reviewService.getReviewUrl(product.id))
        .pipe(
          map(reviews => ({...product, reviews} as Product))
        )
    } else {
      return of(product);
    }
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    const formattedMessage = this.errorService.formatError(err);
    return throwError(() => formattedMessage);
    //throw formattedMessage;
  }

} 
